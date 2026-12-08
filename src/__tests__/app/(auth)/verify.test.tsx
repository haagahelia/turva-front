import VerifyScreen, { VerifyTexts } from "@/app/(auth)/verify";
import { requestVerify } from "@/src/api/auth";
import { ApiError } from "@/src/api/client";
import { useToast } from "@/src/hooks/useToast";
import { useAuthStore } from "@/src/zustand/authStore";
import { useLanguageStore } from "@/src/zustand/store";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";

jest.mock("expo-router", () => ({
  useLocalSearchParams: jest.fn(),
  useRouter: jest.fn(),
  Redirect: jest.fn(() => null),
}));

jest.mock("@/src/hooks/useToast", () => ({
  useToast: jest.fn(),
}));

jest.mock("@/src/api/auth", () => ({
  requestVerify: jest.fn(),
}));

const back = jest.fn();
const show = jest.fn();

const requestVerifyMock = requestVerify as unknown as jest.Mock;
const paramsMock = useLocalSearchParams as unknown as jest.Mock;
const redirectMock = Redirect as unknown as jest.Mock;

const text = VerifyTexts.en;

const pressVerify = () =>
  fireEvent.press(screen.getByRole("button", { name: text.verify }));

const enterCode = (value: string) =>
  fireEvent.changeText(screen.getByTestId("text-input-outlined"), value);

beforeEach(() => {
  jest.clearAllMocks();

  (useRouter as unknown as jest.Mock).mockReturnValue({
    back,
    replace: jest.fn(),
    push: jest.fn(),
  });
  (useToast as unknown as jest.Mock).mockReturnValue({ show });

  paramsMock.mockReturnValue({
    username: "learner",
    email: "learner@myy.haaga-helia.fi",
  });

  useLanguageStore.setState({ language: "en" });
  useAuthStore.setState({
    user: null,
    token: null,
    isLoggedIn: false,
    error: null,
  });
});

describe("VerifyScreen", () => {
  it("requires a code before calling the API", () => {
    render(<VerifyScreen />);

    pressVerify();

    expect(screen.getByText(text.enterCode)).toBeTruthy();
    expect(requestVerifyMock).not.toHaveBeenCalled();
    expect(useAuthStore.getState().token).toBeNull();
  });

  it("shows the invalid code error inline when the backend rejects it", async () => {
    requestVerifyMock.mockRejectedValue(new ApiError("Unauthorized", 401));
    render(<VerifyScreen />);

    enterCode("000000");
    await act(async () => {
      pressVerify();
    });

    expect(screen.getByText(text.invalidCode)).toBeTruthy();
    expect(show).not.toHaveBeenCalled();
    expect(useAuthStore.getState().token).toBeNull();
  });

  it("toasts and stays signed out when the response carries no token", async () => {
    requestVerifyMock.mockResolvedValue({ message: "ok" });
    render(<VerifyScreen />);

    enterCode("123456");
    await act(async () => {
      pressVerify();
    });

    expect(show).toHaveBeenCalledWith(text.failed);
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().isLoggedIn).toBe(false);
  });

  it("signs in with the token returned by the backend", async () => {
    requestVerifyMock.mockResolvedValue({ token: "jwt-123", message: "ok" });
    render(<VerifyScreen />);

    enterCode(" 123456 ");
    await act(async () => {
      pressVerify();
    });

    expect(requestVerifyMock).toHaveBeenCalledWith({
      email: "learner@myy.haaga-helia.fi",
      username: "learner",
      verificationCode: "123456",
    });
    expect(useAuthStore.getState().token).toBe("jwt-123");
    expect(useAuthStore.getState().isLoggedIn).toBe(true);
  });

  it("redirects to login when the route has no username or email", () => {
    paramsMock.mockReturnValue({ username: undefined, email: undefined });
    render(<VerifyScreen />);

    expect(redirectMock.mock.calls[0][0]).toEqual({ href: "/(auth)/login" });
    expect(
      screen.queryByRole("button", { name: text.verify }),
    ).toBeNull();
    expect(requestVerifyMock).not.toHaveBeenCalled();
  });
});
