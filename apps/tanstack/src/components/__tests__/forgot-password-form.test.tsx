import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const EMAIL_LABEL = /email/i;
const SUBMIT_BUTTON = /send reset link/i;
const CHECK_INBOX_RE = /check your inbox/i;

const mockRequestPasswordReset = vi.fn();

vi.mock("@workspace/auth/client", () => ({
  authClient: {
    requestPasswordReset: mockRequestPasswordReset,
  },
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={props.to}>{children}</a>
  ),
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
  },
}));

afterEach(cleanup);

describe("ForgotPasswordForm", () => {
  it("renders email input and submit button", async () => {
    const { ForgotPasswordForm } = await import(
      "../../components/forgot-password-form.js"
    );
    render(<ForgotPasswordForm />);

    expect(screen.getByLabelText(EMAIL_LABEL)).toBeDefined();
    expect(screen.getByRole("button", { name: SUBMIT_BUTTON })).toBeDefined();
  });

  it("calls requestPasswordReset with email on submit and shows success", async () => {
    mockRequestPasswordReset.mockResolvedValueOnce({
      data: { status: true },
      error: null,
    });

    const { ForgotPasswordForm } = await import(
      "../../components/forgot-password-form.js"
    );
    render(<ForgotPasswordForm />);

    fireEvent.change(screen.getByLabelText(EMAIL_LABEL), {
      target: { value: "test@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: SUBMIT_BUTTON }));

    await waitFor(() => {
      expect(mockRequestPasswordReset).toHaveBeenCalledWith({
        email: "test@example.com",
        redirectTo: "/reset-password",
      });
    });

    await waitFor(() => {
      expect(screen.getByText(CHECK_INBOX_RE)).toBeDefined();
    });
  });
});
