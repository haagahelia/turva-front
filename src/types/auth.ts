export interface User {
    id: string;
    email:string;
    username?: string;
}

export type AuthStatus = "unknown" | "authenticated" | "unauthenticated";

export interface AuthState {
    user: User | null;
    token: string | null;
    status: AuthStatus;
    isLoggedIn: boolean;
    isHydrated: boolean;
    isLoading: boolean;
    error: string | null;
    isOnboardingComplete: boolean;

    // Actions
    login: (token: string, user?: User | null) => void;
    logout: () => void;
    setUser: (user: User) => void;
    refreshUser: () => Promise<User | null>;
    setLoading: (isLoading: boolean) => void;
    setError: (error: string | null) => void;
    setIsHydrated: (value: boolean) => void;
    completeOnboarding: () => void;
}

export interface LoginResponse {
    token: string;
    user: User;
}

export interface LoginText {
    title: string
    email: string
    username: string
    login: string
    signup: string;
    fillAll: string;
    invalidEmail: string;
    network: string;
    failed: string;
}
