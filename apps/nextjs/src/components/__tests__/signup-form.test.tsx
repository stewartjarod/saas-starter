import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const NAME_LABEL = /name/i;
const EMAIL_LABEL = /email/i;
const PASSWORD_LABEL = /password/i;
const SIGN_UP_BUTTON = /sign up/i;

const mockSignUpEmail = vi.fn();

vi.mock("@workspace/auth/client", () => ({
  signUp: {
    email: mockSignUpEmail,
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
  },
}));

afterEach(cleanup);

describe("SignupForm", () => {
  it("renders name, email, password fields and submit button", async () => {
    const { SignupForm } = await import("../../components/signup-form");
    render(<SignupForm />);

    expect(screen.getByLabelText(NAME_LABEL)).toBeDefined();
    expect(screen.getByLabelText(EMAIL_LABEL)).toBeDefined();
    expect(screen.getByLabelText(PASSWORD_LABEL)).toBeDefined();
    expect(screen.getByRole("button", { name: SIGN_UP_BUTTON })).toBeDefined();
  });

  it("calls signUp.email with entered fields on submit", async () => {
    mockSignUpEmail.mockResolvedValueOnce({ data: { user: {} }, error: null });

    const { SignupForm } = await import("../../components/signup-form");
    render(<SignupForm />);

    fireEvent.change(screen.getByLabelText(NAME_LABEL), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(EMAIL_LABEL), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(PASSWORD_LABEL), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: SIGN_UP_BUTTON }));

    await waitFor(() => {
      expect(mockSignUpEmail).toHaveBeenCalledWith({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      });
    });
  });
});
