import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const ADD_PASSKEY_RE = /add passkey/i;
const NAME_RE = /name/i;
const SAVE_RE = /save/i;

const mockPasskeys = [
  {
    id: "pk1",
    name: "MacBook Pro",
    createdAt: new Date("2026-01-15").toISOString(),
  },
  {
    id: "pk2",
    name: "iPhone",
    createdAt: new Date("2026-02-20").toISOString(),
  },
];

vi.mock("@workspace/auth/client", () => ({
  authClient: {
    useListPasskeys: vi.fn(() => ({ data: mockPasskeys, isPending: false })),
    passkey: {
      addPasskey: vi.fn(() => Promise.resolve({ error: null })),
      updatePasskey: vi.fn(() => Promise.resolve({ error: null })),
      deletePasskey: vi.fn(() => Promise.resolve({ error: null })),
    },
  },
}));

vi.mock("@workspace/ui/components/card", () => ({
  Card: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  CardHeader: ({ children }: any) => <div>{children}</div>,
  CardTitle: ({ children }: any) => <h3>{children}</h3>,
  CardDescription: ({ children }: any) => <p>{children}</p>,
  CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@workspace/ui/components/button", () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} type="button" {...props}>
      {children}
    </button>
  ),
}));

vi.mock("@workspace/ui/components/dialog", () => ({
  Dialog: ({ children, open }: any) =>
    open ? <div data-testid="dialog">{children}</div> : null,
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h3>{children}</h3>,
  DialogDescription: ({ children }: any) => <p>{children}</p>,
  DialogFooter: ({ children }: any) => <div>{children}</div>,
  DialogClose: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@workspace/ui/components/input", () => ({
  Input: (props: any) => <input {...props} />,
}));

vi.mock("@workspace/ui/components/label", () => ({
  Label: ({ children, ...props }: any) => (
    // biome-ignore lint/a11y/noLabelWithoutControl: test mock
    <label {...props}>{children}</label>
  ),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

afterEach(cleanup);

describe("PasskeyManagement", () => {
  it("renders list of passkeys from useListPasskeys hook", async () => {
    const { PasskeyManagement } = await import(
      "../../components/passkey-management.js"
    );
    render(<PasskeyManagement />);

    expect(screen.getByText("MacBook Pro")).toBeDefined();
    expect(screen.getByText("iPhone")).toBeDefined();
  });

  it("shows empty state when no passkeys exist", async () => {
    const { authClient } = await import("@workspace/auth/client");
    vi.mocked(authClient.useListPasskeys).mockReturnValue({
      data: [],
      isPending: false,
    } as any);

    const { PasskeyManagement } = await import(
      "../../components/passkey-management.js"
    );
    render(<PasskeyManagement />);

    expect(screen.getByText("Add your first passkey")).toBeDefined();
  });

  it("adding passkey calls authClient.passkey.addPasskey with name", async () => {
    const { authClient } = await import("@workspace/auth/client");
    vi.mocked(authClient.useListPasskeys).mockReturnValue({
      data: mockPasskeys,
      isPending: false,
    } as any);

    const { PasskeyManagement } = await import(
      "../../components/passkey-management.js"
    );
    render(<PasskeyManagement />);

    // Click the "Add passkey" button in the header area
    const addButton = screen.getByRole("button", { name: ADD_PASSKEY_RE });
    fireEvent.click(addButton);

    // Dialog should be open - fill in the name
    const nameInput = screen.getByLabelText(NAME_RE);
    fireEvent.change(nameInput, { target: { value: "Work Laptop" } });

    // Submit the form
    const submitButton = screen.getByRole("button", { name: SAVE_RE });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(authClient.passkey.addPasskey).toHaveBeenCalledWith({
        name: "Work Laptop",
      });
    });
  });
});
