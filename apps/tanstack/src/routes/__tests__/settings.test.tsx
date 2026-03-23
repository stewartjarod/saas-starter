import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mockDelete = vi.fn(() => Promise.resolve({ data: {}, error: null }));
const mockNavigate = vi.fn();

vi.mock("@workspace/auth/client", () => ({
  organization: {
    delete: mockDelete,
  },
  useActiveOrganization: () => ({
    data: {
      id: "org-1",
      name: "Test Org",
      slug: "test-org",
      members: [{ userId: "user-1", role: "owner" }],
    },
  }),
  useSession: () => ({
    data: { user: { id: "user-1", name: "Test User", email: "test@test.com" } },
  }),
  usePermission: () => true,
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => {
    const routeFn = (opts: unknown) => {
      (createFileRoute as unknown as { _opts: unknown })._opts = opts;
      return { useNavigate: () => mockNavigate };
    };
    return routeFn;
  },
  useNavigate: () => mockNavigate,
}));

const createFileRoute = vi.mocked(
  (await import("@tanstack/react-router")).createFileRoute
) as unknown as { _opts: { component: React.FC } };

let mockOnOpenChange: ((open: boolean) => void) | undefined;

vi.mock("@workspace/ui/components/dialog", () => ({
  Dialog: ({
    children,
    open,
    onOpenChange,
  }: {
    children: React.ReactNode;
    open: boolean;
    onOpenChange?: (v: boolean) => void;
  }) => {
    mockOnOpenChange = onOpenChange;
    return open ? <div data-testid="dialog">{children}</div> : null;
  },
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
  DialogDescription: ({ children }: any) => <p>{children}</p>,
  DialogFooter: ({ children }: any) => <div>{children}</div>,
  DialogClose: ({ children, render: renderProp, ...props }: any) => {
    const handleClick = () => mockOnOpenChange?.(false);
    if (renderProp) {
      return (
        <button
          onClick={handleClick}
          type="button"
          {...props}
          {...renderProp.props}
        >
          {children}
        </button>
      );
    }
    return (
      <button onClick={handleClick} type="button" {...props}>
        {children}
      </button>
    );
  },
  DialogTrigger: ({ children }: any) => children,
}));

vi.mock("../../components/org-form.js", () => ({
  OrgForm: () => <div data-testid="org-form" />,
}));

vi.mock("../../components/org-logo-upload.js", () => ({
  OrgLogoUpload: () => <div data-testid="org-logo-upload" />,
}));

vi.mock("lucide-react", () => ({
  Loader2: () => <span data-testid="loader" />,
}));

vi.mock("@workspace/ui/components/button", () => ({
  Button: ({
    children,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    children: React.ReactNode;
    variant?: string;
    size?: string;
  }) => (
    <button type="button" {...props}>
      {children}
    </button>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const DELETE_WORKSPACE_BUTTON = /delete workspace/i;
const DONT_DELETE_BUTTON = /don't delete workspace/i;
const YES_DELETE_BUTTON = /yes, delete workspace/i;

async function getSettingsComponent() {
  await import("../_authed/$orgSlug/settings/general.js");
  return createFileRoute._opts.component;
}

describe("Settings — Delete Workspace", () => {
  it("renders delete workspace section with delete button", async () => {
    const SettingsPage = await getSettingsComponent();
    render(<SettingsPage />);

    expect(screen.getByText("Delete Workspace")).toBeDefined();
    expect(
      screen.getByRole("button", { name: DELETE_WORKSPACE_BUTTON })
    ).toBeDefined();
  });

  it("clicking delete button opens confirmation dialog", async () => {
    const SettingsPage = await getSettingsComponent();
    render(<SettingsPage />);

    expect(screen.queryByTestId("dialog")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: DELETE_WORKSPACE_BUTTON })
    );

    expect(screen.getByTestId("dialog")).toBeDefined();
    expect(
      screen.getByRole("button", { name: DONT_DELETE_BUTTON })
    ).toBeDefined();
    expect(
      screen.getByRole("button", { name: YES_DELETE_BUTTON })
    ).toBeDefined();
  });

  it("clicking 'Don't delete workspace' closes dialog without calling API", async () => {
    const SettingsPage = await getSettingsComponent();
    render(<SettingsPage />);

    fireEvent.click(
      screen.getByRole("button", { name: DELETE_WORKSPACE_BUTTON })
    );

    fireEvent.click(screen.getByRole("button", { name: DONT_DELETE_BUTTON }));

    expect(screen.queryByTestId("dialog")).toBeNull();
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("clicking 'Yes, delete workspace' calls organization.delete", async () => {
    const SettingsPage = await getSettingsComponent();
    render(<SettingsPage />);

    fireEvent.click(
      screen.getByRole("button", { name: DELETE_WORKSPACE_BUTTON })
    );

    fireEvent.click(screen.getByRole("button", { name: YES_DELETE_BUTTON }));

    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith({
        organizationId: "org-1",
      });
    });
  });
});
