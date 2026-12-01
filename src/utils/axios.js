import axios from "axios";

const baseURL = import.meta.env.VITE_BACKEND_URL || "";

export const axiosInstance = axios.create({
    baseURL,
    withCredentials: true,
    timeout: 20000,
});

export const getErrorMessage = (error, fallback = "Something went wrong") => {
    return error?.response?.data?.message || error?.message || fallback;
};

let refreshPromise = null;

const SKIP_REFRESH_PATHS = [
    "/api/v2/auth/login",
    "/api/v2/auth/signup",
    "/api/v2/auth/refresh",
    "/api/v1/user/login",
    "/api/v1/user/signup",
    "/api/v1/user/refresh-token",
];

axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error?.config;
        const status = error?.response?.status;
        const requestUrl = originalRequest?.url || "";

        const shouldSkip = SKIP_REFRESH_PATHS.some((path) => requestUrl.includes(path));

        if (status === 401 && originalRequest && !originalRequest._retry && !shouldSkip) {
            originalRequest._retry = true;

            try {
                if (!refreshPromise) {
                    refreshPromise = axiosInstance
                        .post("/api/v2/auth/refresh")
                        .finally(() => {
                            refreshPromise = null;
                        });
                }

                await refreshPromise;
                return axiosInstance(originalRequest);
            } catch (refreshError) {
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);
