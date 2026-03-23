import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const PASSWORD_LABEL = /new password/i;
const CONFIRM_LABEL = /confirm password/i;
const SUBMIT_BUTTON = /reset password/i;
const INVALID_MESSAGE = /invalid or has expired/i;
const NEW_LINK_MESSAGE = /request a new reset link/i;

const mockResetPassword = vi.fn();

vi.mock("@workspace/auth/client", () => ({
  authClient: {
    resetPassword: mockResetPassword,
  },
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

afterEach(cleanup);

describe("ResetPasswordForm", () => {
  it("renders password fields when token is present", async () => {
    const { ResetPasswordForm } = await import(
      "../../components/reset-password-form"
    );
    render(<ResetPasswordForm token="valid-token" />);

    expect(screen.getByLabelText(PASSWORD_LABEL)).toBeDefined();
    expect(screen.getByLabelText(CONFIRM_LABEL)).toBeDefined();
    expect(screen.getByRole("button", { name: SUBMIT_BUTTON })).toBeDefined();
  });

  it("calls resetPassword with newPassword and token on submit", async () => {
    mockResetPassword.mockResolvedValueOnce({
      data: { status: true },
      error: null,
    });

    const { ResetPasswordForm } = await import(
      "../../components/reset-password-form"
    );
    render(<ResetPasswordForm token="valid-token" />);

    fireEvent.change(screen.getByLabelText(PASSWORD_LABEL), {
      target: { value: "newpassword123" },
    });
    fireEvent.change(screen.getByLabelText(CONFIRM_LABEL), {
      target: { value: "newpassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: SUBMIT_BUTTON }));

    await waitFor(() => {
      expect(mockResetPassword).toHaveBeenCalledWith({
        newPassword: "newpassword123",
        token: "valid-token",
      });
    });
  });

  it("shows error state when error prop is INVALID_TOKEN", async () => {
    const { ResetPasswordForm } = await import(
      "../../components/reset-password-form"
    );
    render(<ResetPasswordForm error="INVALID_TOKEN" />);

    expect(screen.getByText(INVALID_MESSAGE)).toBeDefined();
    expect(screen.getByText(NEW_LINK_MESSAGE)).toBeDefined();
  });
});
