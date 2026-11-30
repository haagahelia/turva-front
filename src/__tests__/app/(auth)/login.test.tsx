import LoginScreen, { LoginTexts } from "@/app/(auth)/login";
import { useAuthStore } from "@/src/zustand/authStore";
import { useLanguageStore } from "@/src/zustand/store";
import { fireEvent, render, screen } from "@testing-library/react-native";

jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

jest.mock("@expo/vector-icons", () => ({
  Feather: () => null,
}));

beforeEach(() => {
  useAuthStore.setState({
    isLoggedIn: false,
    token: null,
    user: null,
    error: null,
  });
});

const getText = () => {
  const lang = useLanguageStore.getState().language as "en" | "fi";
  return LoginTexts[lang];
};

const getInputs = () => screen.getAllByTestId("text-input-outlined");

describe("LoginScreen", () => {
  it("shows an error when fields are empty", () => {
    render(<LoginScreen />);

    fireEvent.press(screen.getByRole("button", { name: getText().login }));

    expect(useAuthStore.getState().error).toBe(
      "Please enter both email and password",
    );
    expect(useAuthStore.getState().isLoggedIn).toBe(false);
  });

  it("logs in with email and password", () => {
    render(<LoginScreen />);

    const [emailInput, passwordInput] = getInputs();
    fireEvent.changeText(emailInput, "a@b.com");
    fireEvent.changeText(passwordInput, "secret123");
    fireEvent.press(screen.getByRole("button", { name: getText().login }));

    expect(useAuthStore.getState().isLoggedIn).toBe(true);
    expect(useAuthStore.getState().user?.email).toBe("a@b.com");
  });
});
