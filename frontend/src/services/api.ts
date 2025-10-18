import axios, {type AxiosResponse } from "axios";
import { type AuthResponse, type User, type LeaderboardResponse, type ApiError } from "../types/index";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// Create axios instance
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (
    username: string,
    email: string,
    password: string
  ): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post(
      "/auth/register",
      {
        username,
        email,
        password,
      }
    );
    return response.data;
  },

  login: async (username: string, password: string): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post(
      "/auth/login",
      {
        username,
        password,
      }
    );
    return response.data;
  },

  guestLogin: async (username: string): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post(
      "/auth/guest",
      {
        username,
      }
    );
    return response.data;
  },

  getProfile: async (): Promise<{ user: User }> => {
    const response: AxiosResponse<{ user: User }> = await api.get(
      "/auth/profile"
    );
    return response.data;
  },

  logout: async (): Promise<{ message: string }> => {
    const response: AxiosResponse<{ message: string }> = await api.post(
      "/auth/logout"
    );
    return response.data;
  },

  validateToken: async (): Promise<{ valid: boolean; user: User }> => {
    const response: AxiosResponse<{ valid: boolean; user: User }> =
      await api.get("/auth/validate");
    return response.data;
  },
};

// Leaderboard API
export const leaderboardAPI = {
  getLeaderboard: async (
    limit = 10,
    sortBy = "points",
    page = 1
  ): Promise<LeaderboardResponse> => {
    const response: AxiosResponse<LeaderboardResponse> = await api.get(
      "/leaderboard",
      {
        params: { limit, sortBy, page },
      }
    );
    return response.data;
  },

  getUserStats: async (username: string): Promise<{ user: any }> => {
    const response: AxiosResponse<{ user: any }> = await api.get(
      `/leaderboard/user/${username}`
    );
    return response.data;
  },

  getTopPlayers: async (): Promise<{ topPlayers: any; stats: any }> => {
    const response: AxiosResponse<{ topPlayers: any; stats: any }> =
      await api.get("/leaderboard/top");
    return response.data;
  },
};

// Health check
export const healthAPI = {
  check: async (): Promise<any> => {
    const response: AxiosResponse<any> = await axios.get(
      `${API_BASE_URL}/health`
    );
    return response.data;
  },
};

export default api;
