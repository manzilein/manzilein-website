import apiClient from "./axios";

export interface VerifyOtpPayload {
    identifier: string; // email or phone
    otp: string;
}

export interface ResendOtpPayload {
    identifier: string;
}

export const authApi = {
    // POST /api/auth/verify-otp
    verifyOtp: async (payload: VerifyOtpPayload) => {
        const response = await apiClient.post("/auth/verify-otp", payload);
        return response.data;
    },

    // POST /api/auth/resend-otp
    resendOtp: async (payload: ResendOtpPayload) => {
        const response = await apiClient.post("/auth/resend-otp", payload);
        return response.data;
    },
};