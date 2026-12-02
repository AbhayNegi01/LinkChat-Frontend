import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./MessageSkeleton";
import MessageSearchBar from "./MessageSearchBar";
import { formatDateDivider, formatMessageTime } from "../utils/formatTime.js";
import {
    Ban,
    Check,
    CheckCheck,
    ChevronUp,
    Download,
    FileText,
    Forward,
    Loader2,
    MessageSquare,
    Pencil,
    Reply,
    SmilePlus,
    Trash2,
    X,
} from "lucide-react";
import toast from "react-hot-toast";

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

const getDayKey = (dateStr) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

const formatFileSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const groupReactions = (reactions = [], currentUserId) => {
    const map = new Map();
    for (const r of reactions) {
        if (!r?.emoji) continue;
        const entry = map.get(r.emoji) || { emoji: r.emoji, count: 0, mine: false };
        entry.count += 1;
        if (String(r.userId) === String(currentUserId)) {
            entry.mine = true;
        }
        map.set(r.emoji, entry);
    }
    return Array.from(map.values());
};

const ChatContainer = () => {
    const {
        messages,
        activeConversation,
        isMessagesLoading,
        hasMoreMessages,
        isLoadingOlder,
        loadOlderMessages,
        typingByConversation,
        setReplyingTo,
        setEditingMessage,
        setForwardingMessage,
        deleteMessage,
        toggleReaction,
        highlightedMessageId,
        setHighlightedMessageId,
    } = useChatStore();
    const { authUser } = useAuthStore();

    const [lightboxImage, setLightboxImage] = useState(null);
    const [reactMenuMsgId, setReactMenuMsgId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const messagesContainerRef = useRef(null);
    const previousMessageCountRef = useRef(0);

    const otherUser = activeConversation?.otherParticipant;
    const typingMap = typingByConversation[activeConversation?._id] || {};
    const typingNames = Object.entries(typingMap)
        .filter(([uid]) => uid !== authUser?._id)
        .map(([, name]) => name);

    useEffect(() => {
        if (messages.length > previousMessageCountRef.current && !isLoadingOlder) {
            const el = messagesContainerRef.current;
            if (el) {
                el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
            }
        }
        previousMessageCountRef.current = messages.length;
    }, [messages.length, isLoadingOlder, typingNames.length]);

    useEffect(() => {
        if (!lightboxImage && !deleteTarget && !reactMenuMsgId) return;
        const handleEsc = (e) => {
            if (e.key === "Escape") {
                setLightboxImage(null);
                setReactMenuMsgId(null);
                if (!isDeleting) setDeleteTarget(null);
            }
        };
        document.addEventListener("keydown", handleEsc);
        return () => document.removeEventListener("keydown", handleEsc);
    }, [lightboxImage, deleteTarget, reactMenuMsgId, isDeleting]);

    const jumpToMessage = useCallback(
        (messageId) => {
            const container = messagesContainerRef.current;
            if (!container) return;
            const targetEl = container.querySelector(`[data-message-id="${messageId}"]`);
            if (!targetEl) {
                toast("That message is older — click 'Load older messages' above.");
                return;
            }
            const topOffset =
                targetEl.offsetTop - container.clientHeight / 2 + targetEl.clientHeight / 2;
            container.scrollTo({ top: Math.max(0, topOffset), behavior: "smooth" });
            setHighlightedMessageId(messageId);
            setTimeout(() => {
                if (useChatStore.getState().highlightedMessageId === messageId) {
                    setHighlightedMessageId(null);
                }
            }, 2200);
        },
        [setHighlightedMessageId]
    );

    const handleConfirmDelete = async (scope) => {
        if (!deleteTarget || isDeleting) return;
        setIsDeleting(true);
        await deleteMessage(deleteTarget._id, scope);
        setIsDeleting(false);
        setDeleteTarget(null);
    };

    const groupedItems = useMemo(() => {
        const items = [];
        let lastDay = null;
        for (const msg of messages) {
            const dayKey = getDayKey(msg.createdAt);
            if (dayKey !== lastDay) {
                items.push({ type: "divider", id: `div-${dayKey}`, date: msg.createdAt });
                lastDay = dayKey;
            }
            items.push({ type: "message", id: msg._id, message: msg });
        }
        return items;
    }, [messages]);

    if (!activeConversation) return null;

    return (
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden bg-base-100 h-full">
            <ChatHeader />
            <MessageSearchBar onJumpToMessage={jumpToMessage} />

            {isMessagesLoading ? (
                <MessageSkeleton />
            ) : (
                <div
                    ref={messagesContainerRef}
                    onClick={() => reactMenuMsgId && setReactMenuMsgId(null)}
                    className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 sm:px-5 py-4 space-y-3 bg-base-200/35"
                >
                    {hasMoreMessages && (
                        <div className="flex justify-center pb-2">
                            <button
                                type="button"
                                onClick={loadOlderMessages}
                                disabled={isLoadingOlder}
                                className="btn btn-ghost btn-xs gap-1.5 text-base-content/70 bg-base-100 border border-base-300"
                            >
                                {isLoadingOlder ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                    <ChevronUp className="size-3.5" />
                                )}
                                Load older messages
                            </button>
                        </div>
                    )}

                    {messages.length === 0 ? (
                        <div className="min-h-full flex flex-col items-center justify-center text-center py-12 px-4">
                            <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                                <MessageSquare className="size-6" />
                            </div>
                            <p className="font-semibold text-sm">
                                Start a conversation with {otherUser?.fullName}
                            </p>
                            <p className="text-xs text-base-content/60 mt-1 max-w-xs">
                                Say hello! Send a message, photo, or document to get started.
                            </p>
                        </div>
                    ) : (
                        groupedItems.map((item) => {
                            if (item.type === "divider") {
                                return (
                                    <div key={item.id} className="flex justify-center my-3">
                                        <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-base-200 text-base-content/60 border border-base-300/70">
                                            {formatDateDivider(item.date)}
                                        </span>
                                    </div>
                                );
                            }

                            const message = item.message;
                            const isMine = message.senderId === authUser?._id;
                            const isRead = (message.readBy || []).some(
                                (r) => r.userId !== authUser?._id
                            );
                            const isDelivered =
                                isRead ||
                                (message.deliveredTo || []).some(
                                    (uid) => uid !== authUser?._id
                                );
                            const reactionGroups = groupReactions(
                                message.reactions,
                                authUser?._id
                            );
                            const isHighlighted = highlightedMessageId === message._id;

                            const imageAttachments = (message.attachments || []).filter(
                                (att) => att.resourceType === "image"
                            );
                            const docAttachments = (message.attachments || []).filter(
                                (att) => att.resourceType !== "image"
                            );

                            const replySenderLabel =
                                message.replyTo?.senderId === authUser?._id
                                    ? "You"
                                    : otherUser?.fullName || "Contact";

                            return (
                                <div
                                    key={item.id}
                                    data-message-id={message._id}
                                    className={`group flex flex-col ${
                                        isMine ? "items-end" : "items-start"
                                    }`}
                                >
                                    <div
                                        className={`flex items-end gap-2 max-w-[92%] sm:max-w-[78%] ${
                                            isMine ? "flex-row-reverse" : "flex-row"
                                        }`}
                                    >
                                        {!isMine && (
                                            <img
                                                src={otherUser?.profilePic || "/avatar.png"}
                                                alt={otherUser?.fullName || "User"}
                                                className="size-7 rounded-full object-cover border border-base-300 shrink-0 mb-0.5"
                                            />
                                        )}

                                        <div
                                            className={`relative rounded-2xl px-3.5 py-2 shadow-xs transition-all ${
                                                isMine
                                                    ? "bg-primary text-primary-content rounded-br-sm"
                                                    : "bg-base-100 border border-base-300 text-base-content rounded-bl-sm"
                                            } ${isHighlighted ? "ring-2 ring-info ring-offset-2" : ""}`}
                                        >
                                            {message.isForwarded && !message.deletedForEveryone && (
                                                <div
                                                    className={`flex items-center gap-1 text-[10px] mb-1 ${
                                                        isMine
                                                            ? "text-primary-content/75"
                                                            : "text-base-content/55"
                                                    }`}
                                                >
                                                    <Forward className="size-3" />
                                                    <span>Forwarded</span>
                                                </div>
                                            )}

                                            {message.replyTo && !message.deletedForEveryone && (
                                                <button
                                                    type="button"
                                                    onClick={() => jumpToMessage(message.replyTo._id)}
                                                    className={`w-full text-left mb-2 px-2.5 py-1.5 rounded-xl border-l-2 text-xs transition-opacity hover:opacity-90 ${
                                                        isMine
                                                            ? "bg-black/15 border-primary-content/70 text-primary-content"
                                                            : "bg-base-200/80 border-primary text-base-content"
                                                    }`}
                                                >
                                                    <p className="font-semibold text-[11px]">
                                                        {replySenderLabel}
                                                    </p>
                                                    <p className="truncate opacity-80">
                                                        {message.replyTo.deletedForEveryone
                                                            ? "This message was deleted"
                                                            : message.replyTo.text ||
                                                              message.replyTo.attachments?.[0]?.name ||
                                                              (message.replyTo.image
                                                                  ? "Photo"
                                                                  : "Message")}
                                                    </p>
                                                </button>
                                            )}

                                            {message.deletedForEveryone ? (
                                                <div
                                                    className={`flex items-center gap-1.5 text-xs italic py-0.5 ${
                                                        isMine
                                                            ? "text-primary-content/80"
                                                            : "text-base-content/55"
                                                    }`}
                                                >
                                                    <Ban className="size-3.5 shrink-0" />
                                                    <span>This message was deleted</span>
                                                </div>
                                            ) : (
                                                <>
                                                    {message.image && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setLightboxImage(message.image)
                                                            }
                                                            className="block mb-1.5 rounded-xl overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary/50"
                                                            aria-label="Open photo"
                                                        >
                                                            <img
                                                                src={message.image}
                                                                alt="Message attachment"
                                                                loading="lazy"
                                                                className="max-h-64 max-w-full sm:max-w-[260px] object-cover rounded-xl hover:opacity-95 transition-opacity"
                                                            />
                                                        </button>
                                                    )}

                                                    {imageAttachments.map((att, idx) => (
                                                        <button
                                                            key={`${att.url}-${idx}`}
                                                            type="button"
                                                            onClick={() =>
                                                                setLightboxImage(att.url)
                                                            }
                                                            className="block mb-1.5 rounded-xl overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary/50"
                                                            aria-label={`Open ${att.name}`}
                                                        >
                                                            <img
                                                                src={att.url}
                                                                alt={att.name}
                                                                loading="lazy"
                                                                className="max-h-64 max-w-full sm:max-w-[260px] object-cover rounded-xl hover:opacity-95 transition-opacity"
                                                            />
                                                        </button>
                                                    ))}

                                                    {docAttachments.map((att, idx) => (
                                                        <a
                                                            key={`${att.url}-${idx}`}
                                                            href={att.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            download={att.name}
                                                            className={`flex items-center justify-between gap-3 p-2.5 rounded-xl mb-1.5 border transition-colors ${
                                                                isMine
                                                                    ? "bg-black/15 border-primary-content/20 hover:bg-black/25 text-primary-content"
                                                                    : "bg-base-200/70 border-base-300 hover:bg-base-200 text-base-content"
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                <FileText className="size-4 shrink-0" />
                                                                <div className="min-w-0">
                                                                    <p className="text-xs font-medium truncate max-w-[180px]">
                                                                        {att.name}
                                                                    </p>
                                                                    <p className="text-[10px] opacity-75">
                                                                        {formatFileSize(att.size)}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <Download className="size-4 shrink-0 opacity-80" />
                                                        </a>
                                                    ))}

                                                    {message.text && (
                                                        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                                                            {message.text}
                                                        </p>
                                                    )}
                                                </>
                                            )}

                                            <div
                                                className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
                                                    isMine
                                                        ? "text-primary-content/75"
                                                        : "text-base-content/50"
                                                }`}
                                            >
                                                {message.isEdited && !message.deletedForEveryone && (
                                                    <span>Edited</span>
                                                )}
                                                <span>{formatMessageTime(message.createdAt)}</span>
                                                {isMine &&
                                                    !message.deletedForEveryone &&
                                                    (isRead ? (
                                                        <CheckCheck
                                                            className="size-3.5 text-info"
                                                            aria-label="Read"
                                                        />
                                                    ) : isDelivered ? (
                                                        <CheckCheck
                                                            className="size-3.5"
                                                            aria-label="Delivered"
                                                        />
                                                    ) : (
                                                        <Check
                                                            className="size-3.5"
                                                            aria-label="Sent"
                                                        />
                                                    ))}
                                            </div>
                                        </div>

                                        {/* Hover / Focus Message Actions */}
                                        <div
                                            className={`relative flex items-center gap-0.5 transition-opacity shrink-0 ${
                                                reactMenuMsgId === message._id
                                                    ? "opacity-100"
                                                    : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
                                            }`}
                                        >
                                            {!message.deletedForEveryone && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setReactMenuMsgId((prev) =>
                                                                prev === message._id
                                                                    ? null
                                                                    : message._id
                                                            );
                                                        }}
                                                        className="btn btn-ghost btn-xs btn-circle text-base-content/60"
                                                        aria-label="React to message"
                                                        title="React"
                                                    >
                                                        <SmilePlus className="size-3.5" />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => setReplyingTo(message)}
                                                        className="btn btn-ghost btn-xs btn-circle text-base-content/60"
                                                        aria-label="Reply to message"
                                                        title="Reply"
                                                    >
                                                        <Reply className="size-3.5" />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => setForwardingMessage(message)}
                                                        className="btn btn-ghost btn-xs btn-circle text-base-content/60"
                                                        aria-label="Forward message"
                                                        title="Forward"
                                                    >
                                                        <Forward className="size-3.5" />
                                                    </button>

                                                    {isMine && message.text && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setEditingMessage(message)
                                                            }
                                                            className="btn btn-ghost btn-xs btn-circle text-base-content/60"
                                                            aria-label="Edit message"
                                                            title="Edit"
                                                        >
                                                            <Pencil className="size-3.5" />
                                                        </button>
                                                    )}
                                                </>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => setDeleteTarget(message)}
                                                className="btn btn-ghost btn-xs btn-circle text-base-content/60 hover:text-error"
                                                aria-label="Delete message"
                                                title="Delete"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </button>

                                            {reactMenuMsgId === message._id && (
                                                <div
                                                    onClick={(e) => e.stopPropagation()}
                                                    className={`absolute bottom-full mb-1.5 z-20 flex items-center gap-1 bg-base-100 border border-base-300 rounded-full px-2 py-1 shadow-lg ${
                                                        isMine ? "right-0" : "left-0"
                                                    }`}
                                                >
                                                    {QUICK_REACTIONS.map((emoji) => (
                                                        <button
                                                            key={emoji}
                                                            type="button"
                                                            onClick={() => {
                                                                toggleReaction(message._id, emoji);
                                                                setReactMenuMsgId(null);
                                                            }}
                                                            className="size-7 rounded-full hover:bg-base-200 flex items-center justify-center text-base transition-transform hover:scale-110"
                                                            aria-label={`React with ${emoji}`}
                                                        >
                                                            {emoji}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Reactions Row */}
                                    {reactionGroups.length > 0 && !message.deletedForEveryone && (
                                        <div
                                            className={`flex flex-wrap gap-1 mt-1 ${
                                                isMine ? "justify-end" : "pl-9 justify-start"
                                            }`}
                                        >
                                            {reactionGroups.map((group) => (
                                                <button
                                                    key={group.emoji}
                                                    type="button"
                                                    onClick={() =>
                                                        toggleReaction(message._id, group.emoji)
                                                    }
                                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors ${
                                                        group.mine
                                                            ? "bg-primary/15 border-primary/40 text-primary font-medium"
                                                            : "bg-base-100 border-base-300 text-base-content/80 hover:bg-base-200"
                                                    }`}
                                                >
                                                    <span>{group.emoji}</span>
                                                    <span className="text-[11px]">{group.count}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}

                    {typingNames.length > 0 && (
                        <div className="flex items-end gap-2 justify-start">
                            <img
                                src={otherUser?.profilePic || "/avatar.png"}
                                alt={otherUser?.fullName || "Typing user"}
                                className="size-7 rounded-full object-cover border border-base-300 shrink-0"
                            />
                            <div className="bg-base-100 border border-base-300 rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-1">
                                <span className="size-1.5 rounded-full bg-base-content/50 animate-bounce [animation-delay:-0.3s]" />
                                <span className="size-1.5 rounded-full bg-base-content/50 animate-bounce [animation-delay:-0.15s]" />
                                <span className="size-1.5 rounded-full bg-base-content/50 animate-bounce" />
                            </div>
                        </div>
                    )}
                </div>
            )}

            <MessageInput />

            {/* Image Lightbox */}
            {lightboxImage && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Photo preview"
                    onClick={() => setLightboxImage(null)}
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <button
                        type="button"
                        onClick={() => setLightboxImage(null)}
                        className="btn btn-circle btn-sm bg-base-100 border-none absolute top-4 right-4"
                        aria-label="Close photo preview"
                    >
                        <X className="size-4" />
                    </button>
                    <img
                        src={lightboxImage}
                        alt="Full size attachment"
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
                    />
                </div>
            )}

            {/* Delete Message Confirmation Modal */}
            {deleteTarget && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-msg-title"
                    onClick={() => !isDeleting && setDeleteTarget(null)}
                    className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-sm bg-base-100 border border-base-300 rounded-2xl p-6 shadow-xl space-y-4"
                    >
                        <div className="space-y-1">
                            <h3 id="delete-msg-title" className="text-base font-bold">
                                Delete message?
                            </h3>
                            <p className="text-xs text-base-content/65">
                                Choose whether to remove this message just for you or for everyone in the chat.
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 pt-1">
                            {deleteTarget.senderId === authUser?._id &&
                                !deleteTarget.deletedForEveryone && (
                                    <button
                                        type="button"
                                        disabled={isDeleting}
                                        onClick={() => handleConfirmDelete("everyone")}
                                        className="btn btn-error btn-sm w-full"
                                    >
                                        {isDeleting ? (
                                            <Loader2 className="size-4 animate-spin" />
                                        ) : (
                                            "Delete for everyone"
                                        )}
                                    </button>
                                )}

                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => handleConfirmDelete("me")}
                                className="btn btn-outline btn-sm w-full"
                            >
                                Delete for me
                            </button>

                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setDeleteTarget(null)}
                                className="btn btn-ghost btn-sm w-full"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatContainer;
