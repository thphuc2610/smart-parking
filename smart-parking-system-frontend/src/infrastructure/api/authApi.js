import apiClient from "./client";
import { API_ENDPOINTS } from "../../shared/constants/api";

export const authApi = {
  register: (data) => apiClient.post(API_ENDPOINTS.auth.register, data),
  verifyOTP: (data) => apiClient.post(API_ENDPOINTS.auth.verifyOtp, data),
  resendOTP: (data) => apiClient.post(API_ENDPOINTS.auth.resendOtp, data),
  login: (data) => apiClient.post(API_ENDPOINTS.auth.login, data),
  verifyLoginOTP: (data) => apiClient.post(API_ENDPOINTS.auth.verifyLoginOtp, data),
  getMe: () => apiClient.get(API_ENDPOINTS.auth.me),
  forgotPassword: (email) => apiClient.post(API_ENDPOINTS.auth.forgotPassword, { email }),
  resetPassword: (data) => apiClient.post(API_ENDPOINTS.auth.resetPassword, data),
  googleLogin: (data) => apiClient.post(API_ENDPOINTS.auth.googleLogin, data),
};
