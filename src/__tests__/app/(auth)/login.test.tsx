import LoginScreen, { LoginTexts } from "@/app/(auth)/login";
import { useToast } from "@/src/hooks/useToast";
import { useAuthStore } from "@/src/zustand/authStore";
import { useLanguageStore } from "@/src/zustand/store";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useRouter } from "expo-router";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

jest.mock("@/src/hooks/useToast", () => ({
  useToast: jest.fn(),
}));

jest.mock("@/src/config/api", () => ({
  API_URL: "http://localhost:3000",
}));

jest.mock("@expo/vector-icons", () => ({
  Feather: () => null,
}));

const push = jest.fn();
const replace = jest.fn();
const show = jest.fn();
const fetchMock = jest.fn();

const text = LoginTexts.en;

const getInputs = () => screen.getAllByTestId("text-input-outlined");

const pressLoginButton = () =>
  fireEvent.press(screen.getByRole("button", { name: text.login }));

beforeEach(() => {
  jest.clearAllMocks();

  (useRouter as unknown as jest.Mock).mockReturnValue({
    push,
    replace,
    back: jest.fn(),
  });
  (useToast as unknown as jest.Mock).mockReturnValue({ show });

  fetchMock.mockResolvedValue({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ message: "Verification code sent" }),
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;

  useLanguageStore.setState({ language: "en" });
  useAuthStore.setState({
    isLoggedIn: false,
    token: null,
    user: null,
    error: null,
    isLoading: false,
  });
});

describe("LoginScreen", () => {
  it("shows the fillAll error and does not call the API when fields are empty", () => {
    render(<LoginScreen />);

    pressLoginButton();

    expect(useAuthStore.getState().error).toBe(text.fillAll);
    expect(screen.getByText(text.fillAll)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("shows the invalidEmail error and does not call the API for a malformed email", () => {
    render(<LoginScreen />);

    const [emailInput, usernameInput] = getInputs();
    fireEvent.changeText(usernameInput, "learner");
    fireEvent.changeText(emailInput, "not-an-email");

    pressLoginButton();

    expect(useAuthStore.getState().error).toBe(text.invalidEmail);
    expect(screen.getByText(text.invalidEmail)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("posts to /api/auth/login and navigates to verify", async () => {
    render(<LoginScreen />);

    const [emailInput, usernameInput] = getInputs();
    fireEvent.changeText(emailInput, "learner@myy.haaga-helia.fi");
    fireEvent.changeText(usernameInput, "learner");

    await act(async () => {
      pressLoginButton();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3000/api/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "learner@myy.haaga-helia.fi",
          username: "learner",
        }),
      }),
    );
    expect(push).toHaveBeenCalledWith({
      pathname: "/(auth)/verify",
      params: {
        username: "learner",
        email: "learner@myy.haaga-helia.fi",
      },
    });
    expect(useAuthStore.getState().error).toBeNull();
    expect(show).not.toHaveBeenCalled();
  });
});
