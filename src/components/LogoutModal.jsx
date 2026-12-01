import { useEffect } from "react";
import { Loader2, LogOut, X } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const LogoutModal = () => {
    const { isLogoutModalOpen, isLoggingOut, closeLogoutModal, logout } =
        useAuthStore();

    useEffect(() => {
        if (!isLogoutModalOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !isLoggingOut) {
                closeLogoutModal();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isLogoutModalOpen, isLoggingOut, closeLogoutModal]);

    if (!isLogoutModalOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-modal-title"
            onClick={closeLogoutModal}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm bg-base-100 border border-base-300 rounded-2xl p-6 shadow-xl space-y-5"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-error/10 text-error flex items-center justify-center shrink-0">
                            <LogOut className="size-5" />
                        </div>
                        <div>
                            <h2
                                id="logout-modal-title"
                                className="text-base font-bold leading-snug"
                            >
                                Log out of LinkChat?
                            </h2>
                            <p className="text-xs text-base-content/65 mt-0.5">
                                You will need to sign back in to view your messages.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={closeLogoutModal}
                        disabled={isLoggingOut}
                        className="btn btn-ghost btn-xs btn-circle text-base-content/60"
                        aria-label="Close popup"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                        type="button"
                        onClick={closeLogoutModal}
                        disabled={isLoggingOut}
                        className="btn btn-ghost btn-sm"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={logout}
                        disabled={isLoggingOut}
                        className="btn btn-error btn-sm gap-1.5 "
                    >
                        {isLoggingOut ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                            </>
                        ) : (
                            "Log out"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LogoutModal;
