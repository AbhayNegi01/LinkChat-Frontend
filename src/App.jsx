import { Outlet, useLocation } from "react-router-dom";
import { ErrorBoundary, Header, LogoutModal } from "./components";
import { useAuthStore } from "./store/useAuthStore.js";
import { useThemeStore } from "./store/useThemeStore.js";
import { useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import { Toaster } from "react-hot-toast";

const App = () => {
    const { authUser, checkAuth, isCheckingAuth } = useAuthStore();
    const { theme } = useThemeStore();
    const location = useLocation();

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    const isChatWorkspace = Boolean(authUser) && location.pathname === "/";

    if (isCheckingAuth && !authUser) {
        return (
            <div
                data-theme={theme}
                className="flex items-center justify-center min-h-screen bg-base-100"
            >
                <LoaderCircle className="size-9 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <ErrorBoundary>
            <div
                data-theme={theme}
                className={
                    isChatWorkspace
                        ? "h-[100dvh] w-full overflow-hidden flex flex-col bg-base-100 text-base-content"
                        : "min-h-screen bg-base-100 text-base-content"
                }
            >
                <Toaster
                    position="top-center"
                    toastOptions={{
                        duration: 3200,
                        className: "text-sm font-medium",
                    }}
                />
                {!isChatWorkspace && <Header />}
                <main className={isChatWorkspace ? "flex-1 min-h-0 overflow-hidden" : ""}>
                    <Outlet />
                </main>
                <LogoutModal />
            </div>
        </ErrorBoundary>
    );
};

export default App;
