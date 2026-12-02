import { ArrowLeft, PanelRight, Pin, Search, X } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { formatLastSeen } from "../utils/formatTime";

const ChatHeader = () => {
    const {
        activeConversation,
        clearActiveConversation,
        toggleInfoPanel,
        isInfoPanelOpen,
        isSearchOpen,
        setSearchOpen,
        updateConversationPreferences,
        typingByConversation,
        getSharedMedia,
    } = useChatStore();
    const { onlineUsers } = useAuthStore();

    const otherUser = activeConversation?.otherParticipant;
    if (!activeConversation || !otherUser) return null;

    const isOnline = onlineUsers.includes(otherUser._id);
    const typingMap = typingByConversation[activeConversation._id] || {};
    const isTyping = Object.keys(typingMap).some((uid) => uid !== useAuthStore.getState().authUser?._id);

    const handleToggleInfo = () => {
        const nextOpen = !isInfoPanelOpen;
        toggleInfoPanel();
        if (nextOpen) {
            getSharedMedia(activeConversation._id);
        }
    };

    return (
        <header className="h-16 px-3 sm:px-5 border-b border-base-300 bg-base-100 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
                <button
                    type="button"
                    onClick={clearActiveConversation}
                    className="btn btn-ghost btn-sm btn-circle md:hidden shrink-0"
                    aria-label="Back to conversations"
                >
                    <ArrowLeft className="size-5" />
                </button>

                <button
                    type="button"
                    onClick={handleToggleInfo}
                    className="flex items-center gap-3 min-w-0 text-left group"
                    aria-label="Open conversation details"
                >
                    <div className="relative shrink-0">
                        <img
                            src={otherUser.profilePic || "/avatar.png"}
                            alt={otherUser.fullName}
                            className="size-10 rounded-full object-cover border border-base-300"
                        />
                        {isOnline && (
                            <span
                                className="absolute bottom-0 right-0 size-3 bg-success rounded-full ring-2 ring-base-100"
                                aria-label="Online"
                            />
                        )}
                    </div>

                    <div className="min-w-0">
                        <h2 className="font-semibold text-sm sm:text-base truncate group-hover:text-primary transition-colors">
                            {otherUser.fullName}
                        </h2>
                        <p className="text-xs truncate">
                            {isTyping ? (
                                <span className="text-primary font-medium">Typing...</span>
                            ) : isOnline ? (
                                <span className="text-success font-medium">Online</span>
                            ) : (
                                <span className="text-base-content/60">
                                    {formatLastSeen(otherUser.lastSeen)}
                                </span>
                            )}
                        </p>
                    </div>
                </button>
            </div>

            <div className="flex items-center gap-1 shrink-0">
                <button
                    type="button"
                    onClick={() => setSearchOpen(!isSearchOpen)}
                    className={`btn btn-ghost btn-sm btn-circle ${
                        isSearchOpen ? "text-primary bg-primary/10" : "text-base-content/60"
                    }`}
                    aria-label="Search messages"
                    title="Search messages"
                >
                    <Search className="size-4" />
                </button>

                <button
                    type="button"
                    onClick={() =>
                        updateConversationPreferences(activeConversation._id, {
                            pinned: !activeConversation.pinned,
                        })
                    }
                    className={`btn btn-ghost btn-sm btn-circle ${
                        activeConversation.pinned ? "text-primary bg-primary/10" : "text-base-content/60"
                    }`}
                    aria-label={activeConversation.pinned ? "Unpin conversation" : "Pin conversation"}
                    title={activeConversation.pinned ? "Unpin conversation" : "Pin conversation"}
                >
                    <Pin className="size-4" />
                </button>

                <button
                    type="button"
                    onClick={handleToggleInfo}
                    className={`btn btn-ghost btn-sm btn-circle ${
                        isInfoPanelOpen ? "text-primary bg-primary/10" : "text-base-content/60"
                    }`}
                    aria-label="Toggle conversation info panel"
                    title="Conversation details"
                >
                    <PanelRight className="size-4" />
                </button>

                <button
                    type="button"
                    onClick={clearActiveConversation}
                    className="btn btn-ghost btn-sm btn-circle hidden md:inline-flex text-base-content/60"
                    aria-label="Close conversation"
                    title="Close chat (Esc)"
                >
                    <X className="size-4" />
                </button>
            </div>
        </header>
    );
};

export default ChatHeader;
