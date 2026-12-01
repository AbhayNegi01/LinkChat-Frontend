import { useAuthStore } from "../../store/useAuthStore";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, LogOut, MessageCircleHeart, Settings, User } from "lucide-react";

const Header = () => {
    const { openLogoutModal, authUser } = useAuthStore();
    const location = useLocation();

    return (
        <header className="w-full bg-base-100/90 border-b border-base-300 sticky top-0 z-40 backdrop-blur-md">
            <div className="w-full px-4 sm:px-6 h-14 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    {authUser && location.pathname !== "/" && (
                        <Link
                            to="/"
                            className="btn btn-ghost btn-sm btn-circle"
                            aria-label="Back to chats"
                        >
                            <ArrowLeft className="size-4" />
                        </Link>
                    )}
                    <Link
                        to="/"
                        className="flex items-center gap-2 hover:opacity-85 transition-opacity"
                    >
                        <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <MessageCircleHeart className="size-4 text-primary" />
                        </div>
                        <span className="text-base font-bold tracking-tight">LinkChat</span>
                    </Link>
                </div>

                <div className="flex items-center gap-1.5">
                    <Link
                        to="/settings"
                        className={`btn btn-sm btn-ghost gap-1.5 ${
                            location.pathname === "/settings" ? "bg-base-200" : ""
                        }`}
                    >
                        <Settings className="size-4" />
                        <span className="hidden sm:inline">Settings</span>
                    </Link>

                    {authUser && (
                        <>
                            <Link
                                to="/profile"
                                className={`btn btn-sm btn-ghost gap-1.5 ${
                                    location.pathname === "/profile" ? "bg-base-200" : ""
                                }`}
                            >
                                <User className="size-4" />
                                <span className="hidden sm:inline">Profile</span>
                            </Link>

                            <button
                                type="button"
                                className="btn btn-sm btn-ghost text-error gap-1.5"
                                onClick={openLogoutModal}
                            >
                                <LogOut className="size-4" />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
