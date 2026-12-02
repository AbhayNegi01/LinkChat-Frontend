import { useEffect, useMemo, useState } from "react";
import { Check, Forward, Loader2, Search, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";

const ForwardModal = () => {
    const {
        forwardingMessage,
        clearForwardingMessage,
        conversations,
        users,
        forwardMessage,
    } = useChatStore();

    const [query, setQuery] = useState("");
    const [selectedConvIds, setSelectedConvIds] = useState([]);
    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [isForwarding, setIsForwarding] = useState(false);

    useEffect(() => {
        if (!forwardingMessage) {
            setQuery("");
            setSelectedConvIds([]);
            setSelectedUserIds([]);
            return;
        }
        const handleEsc = (e) => {
            if (e.key === "Escape" && !isForwarding) clearForwardingMessage();
        };
        document.addEventListener("keydown", handleEsc);
        return () => document.removeEventListener("keydown", handleEsc);
    }, [forwardingMessage, isForwarding, clearForwardingMessage]);

    const { matchingConvs, matchingUsers } = useMemo(() => {
        const q = query.trim().toLowerCase();
        const existingPartnerIds = new Set(
            conversations.map((c) => c.otherParticipant?._id).filter(Boolean)
        );

        const convs = conversations.filter((c) => {
            const name = c.otherParticipant?.fullName || c.groupName || "";
            return !q || name.toLowerCase().includes(q);
        });

        const extraUsers = users.filter((u) => {
            if (existingPartnerIds.has(u._id)) return false;
            return !q || u.fullName?.toLowerCase().includes(q);
        });

        return { matchingConvs: convs, matchingUsers: extraUsers };
    }, [conversations, users, query]);

    if (!forwardingMessage) return null;

    const totalSelected = selectedConvIds.length + selectedUserIds.length;

    const toggleConv = (id) => {
        setSelectedConvIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const toggleUser = (id) => {
        setSelectedUserIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleSubmit = async () => {
        if (totalSelected === 0 || isForwarding) return;
        setIsForwarding(true);
        await forwardMessage(forwardingMessage._id, {
            targetConversationIds: selectedConvIds,
            targetUserIds: selectedUserIds,
        });
        setIsForwarding(false);
    };

    const previewText =
        forwardingMessage.text ||
        forwardingMessage.attachments?.[0]?.name ||
        (forwardingMessage.image ? "Photo" : "Message");

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="forward-modal-title"
            onClick={() => !isForwarding && clearForwardingMessage()}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-base-100 border border-base-300 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[80vh]"
            >
                <div className="px-5 py-4 border-b border-base-300 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <Forward className="size-4 text-primary" />
                        <h2 id="forward-modal-title" className="font-semibold text-base">
                            Forward message
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={() => !isForwarding && clearForwardingMessage()}
                        className="btn btn-ghost btn-xs btn-circle"
                        aria-label="Close forward popup"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <div className="px-5 py-3 border-b border-base-200 bg-base-200/40">
                    <p className="text-[11px] font-medium text-base-content/55 mb-0.5">
                        Message preview
                    </p>
                    <p className="text-xs truncate text-base-content/85">{previewText}</p>
                </div>

                <div className="px-5 py-3 border-b border-base-200">
                    <div className="relative">
                        <Search className="size-4 text-base-content/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search people or chats..."
                            aria-label="Search recipients"
                            className="input input-bordered input-sm w-full pl-9 rounded-xl text-sm"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-base-200/70">
                    {matchingConvs.map((conv) => {
                        const target = conv.otherParticipant;
                        if (!target) return null;
                        const checked = selectedConvIds.includes(conv._id);
                        return (
                            <button
                                key={conv._id}
                                type="button"
                                onClick={() => toggleConv(conv._id)}
                                className="w-full px-5 py-2.5 flex items-center justify-between gap-3 hover:bg-base-200/60 transition-colors text-left"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <img
                                        src={target.profilePic || "/avatar.png"}
                                        alt={target.fullName}
                                        className="size-9 rounded-full object-cover border border-base-300 shrink-0"
                                    />
                                    <span className="text-sm font-medium truncate">
                                        {target.fullName}
                                    </span>
                                </div>
                                <span
                                    className={`size-5 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                                        checked
                                            ? "bg-primary border-primary text-primary-content"
                                            : "border-base-300"
                                    }`}
                                >
                                    {checked && <Check className="size-3" />}
                                </span>
                            </button>
                        );
                    })}

                    {matchingUsers.map((user) => {
                        const checked = selectedUserIds.includes(user._id);
                        return (
                            <button
                                key={user._id}
                                type="button"
                                onClick={() => toggleUser(user._id)}
                                className="w-full px-5 py-2.5 flex items-center justify-between gap-3 hover:bg-base-200/60 transition-colors text-left"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <img
                                        src={user.profilePic || "/avatar.png"}
                                        alt={user.fullName}
                                        className="size-9 rounded-full object-cover border border-base-300 shrink-0"
                                    />
                                    <span className="text-sm font-medium truncate">
                                        {user.fullName}
                                    </span>
                                </div>
                                <span
                                    className={`size-5 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                                        checked
                                            ? "bg-primary border-primary text-primary-content"
                                            : "border-base-300"
                                    }`}
                                >
                                    {checked && <Check className="size-3" />}
                                </span>
                            </button>
                        );
                    })}

                    {matchingConvs.length === 0 && matchingUsers.length === 0 && (
                        <p className="p-6 text-center text-xs text-base-content/55">
                            No matching contacts found.
                        </p>
                    )}
                </div>

                <div className="px-5 py-3.5 border-t border-base-300 flex items-center justify-between gap-2 bg-base-100">
                    <span className="text-xs text-base-content/60">
                        {totalSelected === 0
                            ? "Select one or more chats"
                            : `${totalSelected} selected`}
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={clearForwardingMessage}
                            disabled={isForwarding}
                            className="btn btn-ghost btn-sm"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={totalSelected === 0 || isForwarding}
                            className="btn btn-primary btn-sm gap-1.5"
                        >
                            {isForwarding ? (
                                <>
                                    <Loader2 className="size-3.5 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Forward className="size-3.5" />
                                    Forward
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForwardModal;
