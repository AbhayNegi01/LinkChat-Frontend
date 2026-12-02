import { useEffect, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { formatConversationTime } from "../utils/formatTime";

const MessageSearchBar = ({ onJumpToMessage }) => {
    const {
        isSearchOpen,
        setSearchOpen,
        messageSearchQuery,
        messageSearchResults,
        isSearchingMessages,
        searchMessagesInConversation,
        activeConversation,
    } = useChatStore();
    const { authUser } = useAuthStore();
    const [localQuery, setLocalQuery] = useState(messageSearchQuery || "");

    useEffect(() => {
        if (!isSearchOpen) {
            setLocalQuery("");
        }
    }, [isSearchOpen]);

    useEffect(() => {
        if (!isSearchOpen) return;
        const timer = setTimeout(() => {
            searchMessagesInConversation(localQuery);
        }, 250);
        return () => clearTimeout(timer);
    }, [localQuery, isSearchOpen, searchMessagesInConversation]);

    if (!isSearchOpen) return null;

    const otherUser = activeConversation?.otherParticipant;

    return (
        <div className="border-b border-base-300 bg-base-100 px-3 sm:px-5 py-2.5 shrink-0 space-y-2">
            <div className="flex items-center gap-2">
                <div className="relative flex-1">
                    <Search className="size-4 text-base-content/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        autoFocus
                        value={localQuery}
                        onChange={(e) => setLocalQuery(e.target.value)}
                        placeholder="Search messages or file names..."
                        aria-label="Search messages in conversation"
                        className="input input-bordered input-sm w-full pl-9 pr-8 h-9 rounded-xl text-sm"
                    />
                    {localQuery && (
                        <button
                            type="button"
                            onClick={() => setLocalQuery("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                            aria-label="Clear message search"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}
                </div>
                <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="btn btn-ghost btn-sm"
                >
                    Close
                </button>
            </div>

            {localQuery.trim() && (
                <div className="max-h-52 overflow-y-auto rounded-xl border border-base-300 bg-base-200/40 divide-y divide-base-200">
                    {isSearchingMessages ? (
                        <div className="p-4 flex items-center justify-center gap-2 text-xs text-base-content/60">
                            <Loader2 className="size-4 animate-spin" />
                            Searching...
                        </div>
                    ) : messageSearchResults.length === 0 ? (
                        <p className="p-4 text-center text-xs text-base-content/55">
                            No matching messages found.
                        </p>
                    ) : (
                        messageSearchResults.map((msg) => {
                            const isMine = msg.senderId === authUser?._id;
                            const senderLabel = isMine ? "You" : otherUser?.fullName || "Contact";
                            const preview =
                                msg.text ||
                                msg.attachments?.[0]?.name ||
                                (msg.image ? "Photo" : "Message");
                            return (
                                <button
                                    key={msg._id}
                                    type="button"
                                    onClick={() => onJumpToMessage?.(msg._id)}
                                    className="w-full px-3 py-2 text-left hover:bg-base-200/80 transition-colors flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-semibold text-primary">
                                            {senderLabel}
                                        </p>
                                        <p className="text-xs truncate text-base-content/80">
                                            {preview}
                                        </p>
                                    </div>
                                    <span className="text-[11px] text-base-content/50 shrink-0">
                                        {formatConversationTime(msg.createdAt)}
                                    </span>
                                </button>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};

export default MessageSearchBar;
