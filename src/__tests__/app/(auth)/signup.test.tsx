import SignupScreen, { SignupTexts } from "@/app/(auth)/signup";
import { useToast } from "@/src/hooks/useToast";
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

const replace = jest.fn();
const show = jest.fn();
const fetchMock = jest.fn();

const text = SignupTexts.en;

const getInputs = () => screen.getAllByTestId("text-input-outlined");

const pressSignupButton = () =>
  fireEvent.press(screen.getByRole("button", { name: text.signup }));

const fillForm = () => {
  const [emailInput, usernameInput] = getInputs();
  fireEvent.changeText(emailInput, "learner@myy.haaga-helia.fi");
  fireEvent.changeText(usernameInput, "learner");
};

beforeEach(() => {
  jest.clearAllMocks();

  (useRouter as unknown as jest.Mock).mockReturnValue({
    push: jest.fn(),
    replace,
    back: jest.fn(),
  });
  (useToast as unknown as jest.Mock).mockReturnValue({ show });

  fetchMock.mockResolvedValue({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ message: "Account created" }),
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;

  useLanguageStore.setState({ language: "en" });
});

describe("SignupScreen", () => {
  it("shows the fillAll error and does not call the API when fields are empty", () => {
    render(<SignupScreen />);

    pressSignupButton();

    expect(screen.getByText(text.fillAll)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it("shows the invalidEmail error and does not call the API for a malformed email", () => {
    render(<SignupScreen />);

    const [emailInput, usernameInput] = getInputs();
    fireEvent.changeText(usernameInput, "learner");
    fireEvent.changeText(emailInput, "not-an-email");

    pressSignupButton();

    expect(screen.getByText(text.invalidEmail)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it("posts to /api/auth/register, toasts and returns to login", async () => {
    render(<SignupScreen />);

    fillForm();
    await act(async () => {
      pressSignupButton();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3000/api/auth/register",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          username: "learner",
          email: "learner@myy.haaga-helia.fi",
          organizationId: 1,
        }),
      }),
    );
    expect(show).toHaveBeenCalledWith(text.created);
    expect(replace).toHaveBeenCalledWith("/(auth)/login");
  });

  it("toasts the backend message when registration fails", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 409,
      text: async () => JSON.stringify({ message: "Email already in use" }),
    });

    render(<SignupScreen />);

    fillForm();
    await act(async () => {
      pressSignupButton();
    });

    expect(show).toHaveBeenCalledWith("Email already in use");
    expect(replace).not.toHaveBeenCalled();
  });
});
