import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const WORKSPACE_NAME_LABEL = /workspace name/i;
const CONTINUE_BUTTON = /continue/i;
const SEND_INVITES_BUTTON = /send invites/i;

const mockOrgCreate = vi.fn();

vi.mock("@workspace/auth/client", () => ({
  organization: {
    create: mockOrgCreate,
    inviteMember: vi.fn(),
  },
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

afterEach(cleanup);

describe("OnboardingForm", () => {
  it("renders workspace name step first", async () => {
    const { OnboardingForm } = await import(
      "../../components/onboarding-form.js"
    );
    render(<OnboardingForm />);

    expect(screen.getByLabelText(WORKSPACE_NAME_LABEL)).toBeDefined();
    expect(screen.getByRole("button", { name: CONTINUE_BUTTON })).toBeDefined();
  });

  it("after entering workspace name and proceeding, shows invite step", async () => {
    mockOrgCreate.mockResolvedValueOnce({
      data: { id: "org-1", name: "Test Org", slug: "test-org" },
      error: null,
    });

    const { OnboardingForm } = await import(
      "../../components/onboarding-form.js"
    );
    render(<OnboardingForm />);

    fireEvent.change(screen.getByLabelText(WORKSPACE_NAME_LABEL), {
      target: { value: "Test Org" },
    });
    fireEvent.click(screen.getByRole("button", { name: CONTINUE_BUTTON }));

    await waitFor(() => {
      expect(mockOrgCreate).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Test Org" })
      );
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: SEND_INVITES_BUTTON })
      ).toBeDefined();
    });
  });
});
