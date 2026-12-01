import { useEffect, useMemo, useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./MessageSkeleton";
import { formatDateDivider, formatMessageTime } from "../utils/formatTime.js";
import { Check, CheckCheck, ChevronUp, Loader2, MessageSquare, X } from "lucide-react";

const getDayKey = (dateStr) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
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
    } = useChatStore();
    const { authUser } = useAuthStore();

    const [lightboxImage, setLightboxImage] = useState(null);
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
        if (!lightboxImage) return;
        const handleEsc = (e) => {
            if (e.key === "Escape") setLightboxImage(null);
        };
        document.addEventListener("keydown", handleEsc);
        return () => document.removeEventListener("keydown", handleEsc);
    }, [lightboxImage]);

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

            {isMessagesLoading ? (
                <MessageSkeleton />
            ) : (
                <div
                    ref={messagesContainerRef}
                    className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 sm:px-5 py-4 space-y-3 bg-base-200/35"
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
                                Say hello! Send a message or share a photo to get started.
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
                                isRead || (message.deliveredTo || []).length > 0;

                            return (
                                <div
                                    key={item.id}
                                    className={`flex items-end gap-2 ${
                                        isMine ? "justify-end" : "justify-start"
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
                                        className={`max-w-[78%] sm:max-w-[68%] rounded-2xl px-3.5 py-2 shadow-xs ${
                                            isMine
                                                ? "bg-primary text-primary-content rounded-br-sm"
                                                : "bg-base-100 border border-base-300 text-base-content rounded-bl-sm"
                                        }`}
                                    >
                                        {message.image && (
                                            <button
                                                type="button"
                                                onClick={() => setLightboxImage(message.image)}
                                                className="block mb-1.5 rounded-xl overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary/50"
                                                aria-label="Open image attachment"
                                            >
                                                <img
                                                    src={message.image}
                                                    alt="Message attachment"
                                                    loading="lazy"
                                                    className="max-h-64 max-w-full sm:max-w-[260px] object-cover rounded-xl hover:opacity-95 transition-opacity"
                                                />
                                            </button>
                                        )}

                                        {message.text && (
                                            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                                                {message.text}
                                            </p>
                                        )}

                                        <div
                                            className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                                isMine
                                                    ? "text-primary-content/75"
                                                    : "text-base-content/50"
                                            }`}
                                        >
                                            <span>{formatMessageTime(message.createdAt)}</span>
                                            {isMine &&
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

            {lightboxImage && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Image preview"
                    onClick={() => setLightboxImage(null)}
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <button
                        type="button"
                        onClick={() => setLightboxImage(null)}
                        className="btn btn-circle btn-sm bg-base-100 border-none absolute top-4 right-4"
                        aria-label="Close image preview"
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
        </div>
    );
};

export default ChatContainer;
