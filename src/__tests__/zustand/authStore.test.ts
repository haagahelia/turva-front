import AsyncStorage from "@react-native-async-storage/async-storage";
import { getCurrentUser } from "@/src/api/auth";
import { ApiError } from "@/src/api/client";
import { useAuthStore } from "@/src/zustand/authStore";

jest.mock("@/src/api/auth", () => ({
  getCurrentUser: jest.fn(),
  toUser: (profile: { userId: number; email: string; profileName: string }) => ({
    id: String(profile.userId),
    email: profile.email,
    username: profile.profileName,
  }),
}));

const user = { id: "1", email: "test@test.com", username: "test" };

const getCurrentUserMock = getCurrentUser as unknown as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();

  useAuthStore.setState({
    user: null,
    token: null,
    status: "unknown",
    isLoggedIn: false,
    isOnboardingComplete: false,
    isHydrated: false,
    error: null,
    isLoading: false,
  });
});

describe("authStore", () => {
  it("signIn stores the token and user", () => {
    useAuthStore.getState().login("abc", user);

    const state = useAuthStore.getState();
    expect(state.isLoggedIn).toBe(true);
    expect(state.status).toBe("authenticated");
    expect(state.token).toBe("abc");
    expect(state.user).toEqual(user);
  });

  it("logout clears the session", () => {
    useAuthStore.getState().login("abc", user);
    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.isLoggedIn).toBe(false);
    expect(state.status).toBe("unauthenticated");
    expect(state.token).toBeNull();
    expect(state.user).toBeNull();
  });

  it("logout keeps onboarding completed", () => {
    useAuthStore.getState().completeOnboarding();
    useAuthStore.getState().login("abc", user);
    useAuthStore.getState().logout();

    expect(useAuthStore.getState().isOnboardingComplete).toBe(true);
  });

  it("refreshUser stores the profile returned by the backend", async () => {
    getCurrentUserMock.mockResolvedValue({
      userId: 2,
      profileName: "learner",
      profilePictureUrl: null,
      email: "learner@myy.haaga-helia.fi",
      role: "user",
    });

    useAuthStore.getState().login("abc");

    await useAuthStore.getState().refreshUser();

    expect(getCurrentUserMock).toHaveBeenCalledWith("abc");
    expect(useAuthStore.getState().user).toEqual({
      id: "2",
      email: "learner@myy.haaga-helia.fi",
      username: "learner",
    });
  });

  it("refreshUser signs out when the backend rejects the token", async () => {
    useAuthStore.getState().login("abc", user);
    getCurrentUserMock.mockRejectedValue(new ApiError("Unauthorized", 401));

    await useAuthStore.getState().refreshUser();

    const state = useAuthStore.getState();
    expect(state.isLoggedIn).toBe(false);
    expect(state.status).toBe("unauthenticated");
    expect(state.token).toBeNull();
  });

  it("refreshUser keeps the session on a network failure", async () => {
    useAuthStore.getState().login("abc", user);
    getCurrentUserMock.mockRejectedValue(new ApiError("Offline", 0));

    await useAuthStore.getState().refreshUser();

    const state = useAuthStore.getState();
    expect(state.isLoggedIn).toBe(true);
    expect(state.token).toBe("abc");
    expect(state.user).toEqual(user);
  });

  it("does not log out a newer session when a stale refresh gets a 401", async () => {
    let rejectRefresh: (err: unknown) => void = () => {};
    getCurrentUserMock.mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          rejectRefresh = reject;
        }),
    );

    useAuthStore.getState().login("old-token", user);
    const pending = useAuthStore.getState().refreshUser();

    useAuthStore.getState().login("new-token", user);
    rejectRefresh(new ApiError("Unauthorized", 401));
    await pending;

    const state = useAuthStore.getState();
    expect(state.token).toBe("new-token");
    expect(state.isLoggedIn).toBe(true);
  });

  it("refreshUser does nothing without a token", async () => {
    await useAuthStore.getState().refreshUser();

    expect(getCurrentUserMock).not.toHaveBeenCalled();
  });

  it("still marks hydration done when storage cannot be read", async () => {
    useAuthStore.setState({ isHydrated: false, status: "unknown" });
    (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(
      new Error("storage unavailable"),
    );

    await useAuthStore.persist.rehydrate();

    const state = useAuthStore.getState();
    expect(state.isHydrated).toBe(true);
    expect(state.status).toBe("unauthenticated");
    expect(state.token).toBeNull();
  });
});
