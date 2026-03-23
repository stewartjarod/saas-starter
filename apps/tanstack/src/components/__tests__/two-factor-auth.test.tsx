import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mockUseSession = vi.fn(() => ({
  data: {
    user: { twoFactorEnabled: false },
  },
}));

const mockEnable = vi.fn(() =>
  Promise.resolve({
    data: {
      totpURI:
        "otpauth://totp/SaaS%20Starter:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=SaaS%20Starter",
      backupCodes: [
        "code1",
        "code2",
        "code3",
        "code4",
        "code5",
        "code6",
        "code7",
        "code8",
      ],
    },
    error: null,
  })
);
const mockVerifyTotp = vi.fn(() => Promise.resolve({ error: null }));
const mockDisable = vi.fn(() => Promise.resolve({ error: null }));

vi.mock("@workspace/auth/client", () => ({
  useSession: mockUseSession,
  authClient: {
    twoFactor: {
      enable: mockEnable,
      verifyTotp: mockVerifyTotp,
      disable: mockDisable,
    },
  },
}));

vi.mock("@workspace/ui/components/card", () => ({
  Card: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  CardHeader: ({ children }: any) => <div>{children}</div>,
  CardTitle: ({ children }: any) => <h3>{children}</h3>,
  CardDescription: ({ children }: any) => <p>{children}</p>,
  CardContent: ({ children }: any) => <div>{children}</div>,
  CardAction: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@workspace/ui/components/badge", () => ({
  Badge: ({ children }: any) => <span data-testid="badge">{children}</span>,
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
}));

vi.mock("@workspace/ui/components/input", () => ({
  Input: (props: any) => <input {...props} />,
}));

vi.mock("@workspace/ui/components/label", () => ({
  // biome-ignore lint/a11y/noLabelWithoutControl: test mock with htmlFor passthrough
  Label: ({ children, ...props }: any) => <label {...props}>{children}</label>,
}));

vi.mock("qrcode.react", () => ({
  QRCodeSVG: ({ value }: any) => <div data-testid="qr-code">{value}</div>,
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mockUseSession.mockImplementation(() => ({
    data: {
      user: { twoFactorEnabled: false },
    },
  }));
});

const ENABLE_RE = /enable/i;
const DISABLE_RE = /disable/i;
const PASSWORD_RE = /password/i;
const CONTINUE_RE = /continue/i;

describe("TwoFactorAuth", () => {
  it("shows Enable 2FA button when twoFactorEnabled is false", async () => {
    const { TwoFactorAuth } = await import(
      "../../components/two-factor-auth.js"
    );
    render(<TwoFactorAuth />);

    expect(screen.getByText("Two-Factor Authentication")).toBeDefined();
    expect(screen.queryByTestId("badge")).toBeNull();
    expect(screen.getByText("Enable two-factor authentication")).toBeDefined();
    expect(screen.getByRole("button", { name: ENABLE_RE })).toBeDefined();
  });

  it("shows Enabled badge and Disable button when twoFactorEnabled is true", async () => {
    mockUseSession.mockReturnValue({
      data: {
        user: { twoFactorEnabled: true },
      },
    });

    const { TwoFactorAuth } = await import(
      "../../components/two-factor-auth.js"
    );
    render(<TwoFactorAuth />);

    expect(screen.getByTestId("badge").textContent).toBe("Enabled");
    expect(screen.getByRole("button", { name: DISABLE_RE })).toBeDefined();
  });

  it("enable flow: password prompt calls twoFactor.enable and shows QR code", async () => {
    const { TwoFactorAuth } = await import(
      "../../components/two-factor-auth.js"
    );
    render(<TwoFactorAuth />);

    fireEvent.click(screen.getByRole("button", { name: ENABLE_RE }));

    await waitFor(() => {
      expect(screen.getByTestId("dialog")).toBeDefined();
    });
    expect(screen.getByLabelText(PASSWORD_RE)).toBeDefined();

    fireEvent.change(screen.getByLabelText(PASSWORD_RE), {
      target: { value: "mypassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: CONTINUE_RE }));

    await waitFor(() => {
      expect(mockEnable).toHaveBeenCalledWith({
        password: "mypassword123",
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId("qr-code")).toBeDefined();
    });
  });
});
