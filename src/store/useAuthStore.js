import { create } from "zustand";
import { axiosInstance, getErrorMessage } from "../utils/axios.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { useChatStore } from "./useChatStore.js";

const base_url = import.meta.env.VITE_BACKEND_URL || window.location.origin;

export const useAuthStore = create((set, get) => ({
    authUser: null,
    isSigningUp: false,
    isLoggingIn: false,
    isDemoLoggingIn: false,
    isLoggingOut: false,
    isLogoutModalOpen: false,
    isUpdatingProfile: false,
    isCheckingAuth: true,
    onlineUsers: [],
    socket: null,

    openLogoutModal: () => set({ isLogoutModalOpen: true }),
    closeLogoutModal: () => {
        if (!get().isLoggingOut) {
            set({ isLogoutModalOpen: false });
        }
    },

    checkAuth: async () => {
        try {
            const res = await axiosInstance.get("/api/v2/auth/me");
            const user = res.data?.data?.user || null;
            set({ authUser: user });
            if (user) {
                get().connectSocket();
            }
        } catch {
            set({ authUser: null });
        } finally {
            set({ isCheckingAuth: false });
        }
    },

    signup: async (data) => {
        set({ isSigningUp: true });
        try {
            const res = await axiosInstance.post("/api/v2/auth/signup", data);
            const user = res.data?.data?.user || null;
            set({ authUser: user });
            toast.success("Account created successfully.");
            if (user) {
                get().connectSocket();
            }
            return true;
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to create account."));
            return false;
        } finally {
            set({ isSigningUp: false });
        }
    },

    login: async (data) => {
        set({ isLoggingIn: true });
        try {
            const res = await axiosInstance.post("/api/v2/auth/login", data);
            const user = res.data?.data?.user || null;
            set({ authUser: user });
            toast.success("Logged in successfully.");
            if (user) {
                get().connectSocket();
            }
            return true;
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to sign in."));
            return false;
        } finally {
            set({ isLoggingIn: false });
        }
    },

    demoLogin: async () => {
        set({ isDemoLoggingIn: true });
        try {
            const res = await axiosInstance.post("/api/v2/auth/demo");
            const user = res.data?.data?.user || null;
            set({ authUser: user });
            toast.success("Signed in with Demo Account.");
            if (user) {
                get().connectSocket();
            }
            return true;
        } catch (error) {
            toast.error(getErrorMessage(error, "Demo login is currently unavailable."));
            return false;
        } finally {
            set({ isDemoLoggingIn: false });
        }
    },

    logout: async () => {
        set({ isLoggingOut: true });
        try {
            await axiosInstance.post("/api/v2/auth/logout");
        } catch (error) {
            toast.error(getErrorMessage(error, "Logout encountered an issue."));
        } finally {
            get().disconnectSocket();
            useChatStore.getState().resetChatState();
            set({
                authUser: null,
                onlineUsers: [],
                isLoggingOut: false,
                isLogoutModalOpen: false,
            });
            toast.success("Logged out successfully.");
        }
    },

    updateProfile: async (data) => {
        set({ isUpdatingProfile: true });
        try {
            const res = await axiosInstance.patch("/api/v2/users/profile", data);
            const user = res.data?.data?.user || null;
            if (user) {
                set({ authUser: user });
            }
            toast.success("Profile updated successfully.");
            return true;
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to update profile."));
            return false;
        } finally {
            set({ isUpdatingProfile: false });
        }
    },

    connectSocket: () => {
        const { authUser, socket } = get();
        if (!authUser || socket?.connected) return;

        if (socket) {
            socket.removeAllListeners();
            socket.disconnect();
        }

        const newSocket = io(base_url, {
            withCredentials: true,
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 1000,
        });

        newSocket.on("getOnlineUsers", (userIds) => {
            set({ onlineUsers: Array.isArray(userIds) ? userIds : [] });
        });

        newSocket.on("user:offline", ({ userId, lastSeen }) => {
            if (userId && lastSeen) {
                useChatStore.getState().updateUserLastSeen(userId, lastSeen);
            }
        });

        set({ socket: newSocket });
    },

    disconnectSocket: () => {
        const { socket } = get();
        if (socket) {
            socket.removeAllListeners();
            socket.disconnect();
        }
        set({ socket: null, onlineUsers: [] });
    },
}));
