export interface User {
    id: string;
    name?: string;
    email: string;
    phone?: string;
    avatar?: string;
    [key: string]: unknown;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

export interface RegisterPayload {
    name?: string;
    email: string;
    phone?: string;
    password?: string;
    [key: string]: unknown;
}

export interface LoginPayload {
    identifier?: string;
    email?: string;
    password?: string;
}

export interface VerifyOtpPayload {
    identifier: string;
    otp: string;
}