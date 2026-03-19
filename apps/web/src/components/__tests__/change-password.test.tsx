import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const CHANGE_PASSWORD_BUTTON = /change password/i;
const CURRENT_PASSWORD_LABEL = /current password/i;
const NEW_PASSWORD_LABEL = /^new password$/i;
const CONFIRM_PASSWORD_LABEL = /confirm new password/i;
const SAVE_BUTTON = /^save$/i;

const mockChangePassword = vi.fn(() => Promise.resolve({ error: null }));

vi.mock("@workspace/auth/client", () => ({
  authClient: {
    changePassword: mockChangePassword,
  },
}));

vi.mock("@workspace/ui/components/card", () => ({
  Card: ({ children, ...props }: any) => (
    <div data-testid="card" {...props}>
      {children}
    </div>
  ),
  CardHeader: ({ children }: any) => <div>{children}</div>,
  CardTitle: ({ children }: any) => <h3>{children}</h3>,
  CardDescription: ({ children }: any) => <p>{children}</p>,
  CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@workspace/ui/components/dialog", () => ({
  Dialog: ({ children, open }: { children: React.ReactNode; open: boolean }) =>
    open ? <div data-testid="dialog">{children}</div> : null,
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
  DialogDescription: ({ children }: any) => <p>{children}</p>,
  DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@workspace/ui/components/button", () => ({
  Button: ({
    children,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    children: React.ReactNode;
  }) => (
    <button type="button" {...props}>
      {children}
    </button>
  ),
}));

vi.mock("@workspace/ui/components/input", () => ({
  Input: (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} />
  ),
}));

vi.mock("@workspace/ui/components/label", () => ({
  Label: ({
    children,
    ...props
  }: React.LabelHTMLAttributes<HTMLLabelElement> & {
    children: React.ReactNode;
    // biome-ignore lint/a11y/noLabelWithoutControl: test mock passes htmlFor via spread
  }) => <label {...props}>{children}</label>,
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ChangePassword", () => {
  it("renders card with Change Password button that opens dialog", async () => {
    const { ChangePassword } = await import(
      "../../components/change-password.js"
    );
    render(<ChangePassword />);

    expect(screen.getByText("Password")).toBeDefined();
    expect(screen.getByText("Change your account password")).toBeDefined();

    const button = screen.getByRole("button", { name: CHANGE_PASSWORD_BUTTON });
    expect(button).toBeDefined();

    expect(screen.queryByTestId("dialog")).toBeNull();

    fireEvent.click(button);

    expect(screen.getByTestId("dialog")).toBeDefined();
  });

  it("submitting form calls authClient.changePassword with correct params", async () => {
    mockChangePassword.mockResolvedValueOnce({ error: null });

    const { ChangePassword } = await import(
      "../../components/change-password.js"
    );
    render(<ChangePassword />);

    fireEvent.click(
      screen.getByRole("button", { name: CHANGE_PASSWORD_BUTTON })
    );

    fireEvent.change(screen.getByLabelText(CURRENT_PASSWORD_LABEL), {
      target: { value: "oldpass123" },
    });
    fireEvent.change(screen.getByLabelText(NEW_PASSWORD_LABEL), {
      target: { value: "newpass456" },
    });
    fireEvent.change(screen.getByLabelText(CONFIRM_PASSWORD_LABEL), {
      target: { value: "newpass456" },
    });

    fireEvent.click(screen.getByRole("button", { name: SAVE_BUTTON }));

    await waitFor(() => {
      expect(mockChangePassword).toHaveBeenCalledWith({
        currentPassword: "oldpass123",
        newPassword: "newpass456",
        revokeOtherSessions: true,
      });
    });
  });

  it("shows error toast when passwords do not match", async () => {
    const { toast } = await import("sonner");
    const { ChangePassword } = await import(
      "../../components/change-password.js"
    );
    render(<ChangePassword />);

    fireEvent.click(
      screen.getByRole("button", { name: CHANGE_PASSWORD_BUTTON })
    );

    fireEvent.change(screen.getByLabelText(CURRENT_PASSWORD_LABEL), {
      target: { value: "oldpass123" },
    });
    fireEvent.change(screen.getByLabelText(NEW_PASSWORD_LABEL), {
      target: { value: "newpass456" },
    });
    fireEvent.change(screen.getByLabelText(CONFIRM_PASSWORD_LABEL), {
      target: { value: "different789" },
    });

    fireEvent.click(screen.getByRole("button", { name: SAVE_BUTTON }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Passwords do not match");
    });

    expect(mockChangePassword).not.toHaveBeenCalled();
  });
});
