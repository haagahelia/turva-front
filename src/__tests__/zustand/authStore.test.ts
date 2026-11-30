import { useAuthStore } from "@/src/zustand/authStore";

const user = { id: "1", email: "test@test.com", username: "test" };

beforeEach(() => {
  useAuthStore.setState({
    user: null,
    token: null,
    isLoggedIn: false,
    isOnboardingComplete: false,
    error: null,
    isLoading: false,
  });
});

describe("authStore", () => {
  it("login stores the token and user", () => {
    useAuthStore.getState().login("abc", user);

    const state = useAuthStore.getState();
    expect(state.isLoggedIn).toBe(true);
    expect(state.token).toBe("abc");
    expect(state.user).toEqual(user);
  });

  it("logout clears the session", () => {
    useAuthStore.getState().login("abc", user);
    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.isLoggedIn).toBe(false);
    expect(state.token).toBeNull();
    expect(state.user).toBeNull();
  });

  it("logout keeps onboarding completed", () => {
    useAuthStore.getState().completeOnboarding();
    useAuthStore.getState().login("abc", user);
    useAuthStore.getState().logout();

    expect(useAuthStore.getState().isOnboardingComplete).toBe(true);
  });
});
