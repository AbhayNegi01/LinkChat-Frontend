import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { LoaderCircle } from "lucide-react";

export default function AuthLayout({ children, authentication = true }) {
    const { authUser, isCheckingAuth } = useAuthStore();

    if (isCheckingAuth) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <LoaderCircle className="size-8 animate-spin text-primary" />
            </div>
        );
    }

    if (authentication && !authUser) {
        return <Navigate to="/login" replace />;
    }

    if (!authentication && authUser) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}
