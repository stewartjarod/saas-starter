import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const CHECK_EMAIL = /check your email/i;
const RESEND_BUTTON = /resend/i;
const VERIFICATION_SENT = /verification email sent/i;

const mockSendVerificationEmail = vi.fn();

vi.mock("@workspace/auth/client", () => ({
  sendVerificationEmail: mockSendVerificationEmail,
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={props.to}>{children}</a>
  ),
  useSearch: () => ({ email: "test@example.com" }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("VerifyEmail", () => {
  it("renders check-email message and resend button", async () => {
    const { VerifyEmail } = await import("../../components/verify-email.js");
    render(<VerifyEmail />);

    expect(screen.getByText(CHECK_EMAIL)).toBeDefined();
    expect(screen.getByRole("button", { name: RESEND_BUTTON })).toBeDefined();
  });

  it("calls sendVerificationEmail with email on resend click", async () => {
    mockSendVerificationEmail.mockResolvedValueOnce({ error: null });

    const { VerifyEmail } = await import("../../components/verify-email.js");
    render(<VerifyEmail />);

    fireEvent.click(screen.getByRole("button", { name: RESEND_BUTTON }));

    await waitFor(() => {
      expect(mockSendVerificationEmail).toHaveBeenCalledWith({
        email: "test@example.com",
        callbackURL: "/onboarding",
      });
    });
  });

  it("shows success feedback after resend", async () => {
    mockSendVerificationEmail.mockResolvedValueOnce({ error: null });
    const { toast } = await import("sonner");

    const { VerifyEmail } = await import("../../components/verify-email.js");
    render(<VerifyEmail />);

    fireEvent.click(screen.getByRole("button", { name: RESEND_BUTTON }));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        expect.stringMatching(VERIFICATION_SENT)
      );
    });
  });
});
