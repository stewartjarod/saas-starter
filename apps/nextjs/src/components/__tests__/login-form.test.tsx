import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const EMAIL_LABEL = /email/i;
const PASSWORD_LABEL = /password/i;
const SIGN_IN_BUTTON = /^sign in$/i;

const mockSignInEmail = vi.fn();
const mockPush = vi.fn();
let mockRedirect: string | null = null;

vi.mock("@workspace/auth/client", () => ({
  authClient: {
    signIn: { passkey: vi.fn() },
  },
  signIn: {
    email: mockSignInEmail,
  },
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => ({
    get: (key: string) => (key === "redirect" ? mockRedirect : null),
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
  },
}));

afterEach(() => {
  cleanup();
  mockPush.mockClear();
  mockRedirect = null;
});

describe("LoginForm", () => {
  it("renders email, password inputs and submit button", async () => {
    const { LoginForm } = await import("../../components/login-form");
    render(<LoginForm />);

    expect(screen.getByLabelText(EMAIL_LABEL)).toBeDefined();
    expect(screen.getByLabelText(PASSWORD_LABEL)).toBeDefined();
    expect(screen.getByRole("button", { name: SIGN_IN_BUTTON })).toBeDefined();
  });

  it("calls signIn.email with entered credentials on submit", async () => {
    mockSignInEmail.mockResolvedValueOnce({
      data: { session: {} },
      error: null,
    });

    const { LoginForm } = await import("../../components/login-form");
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(EMAIL_LABEL), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(PASSWORD_LABEL), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: SIGN_IN_BUTTON }));

    await waitFor(() => {
      expect(mockSignInEmail).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });
  });

  it("navigates to /dashboard by default after login", async () => {
    mockSignInEmail.mockResolvedValueOnce({
      data: { session: {} },
      error: null,
    });

    const { LoginForm } = await import("../../components/login-form");
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(EMAIL_LABEL), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(PASSWORD_LABEL), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: SIGN_IN_BUTTON }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("navigates to redirect param after login when provided", async () => {
    mockRedirect = "/invite/abc123";
    mockSignInEmail.mockResolvedValueOnce({
      data: { session: {} },
      error: null,
    });

    const { LoginForm } = await import("../../components/login-form");
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(EMAIL_LABEL), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(PASSWORD_LABEL), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: SIGN_IN_BUTTON }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/invite/abc123");
    });
  });
});
