import { useState } from "react";
import { Archive, Bell, BellOff, Calendar, Image as ImageIcon, Mail, Pin, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { formatLastSeen } from "../utils/formatTime";

const ConversationInfoPanel = () => {
    const {
        activeConversation,
        isInfoPanelOpen,
        setInfoPanelOpen,
        sharedMedia,
        isMediaLoading,
        updateConversationPreferences,
    } = useChatStore();
    const { onlineUsers } = useAuthStore();
    const [previewUrl, setPreviewUrl] = useState(null);

    if (!isInfoPanelOpen || !activeConversation) return null;

    const otherUser = activeConversation.otherParticipant;
    if (!otherUser) return null;

    const isOnline = onlineUsers.includes(otherUser._id);

    return (
        <>
            <aside
                aria-label="Conversation details"
                className="fixed inset-y-0 right-0 z-40 w-80 max-w-full h-full min-h-0 overflow-hidden bg-base-100 border-l border-base-300 flex flex-col shadow-xl lg:static lg:shadow-none shrink-0"
            >
                <div className="h-16 px-4 border-b border-base-300 flex items-center justify-between shrink-0">
                    <h3 className="font-semibold text-sm">Contact Info</h3>
                    <button
                        type="button"
                        onClick={() => setInfoPanelOpen(false)}
                        className="btn btn-ghost btn-sm btn-circle"
                        aria-label="Close contact info"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-6">
                    {/* Profile Card */}
                    <div className="flex flex-col items-center text-center space-y-2.5">
                        <div className="relative">
                            <img
                                src={otherUser.profilePic || "/avatar.png"}
                                alt={otherUser.fullName}
                                className="size-20 rounded-full object-cover border border-base-300"
                            />
                            {isOnline && (
                                <span className="absolute bottom-1 right-1 size-3.5 bg-success rounded-full ring-2 ring-base-100" />
                            )}
                        </div>
                        <div>
                            <h4 className="font-semibold text-base">{otherUser.fullName}</h4>
                            <p className="text-xs text-base-content/60 mt-0.5">
                                {isOnline ? "Online" : formatLastSeen(otherUser.lastSeen)}
                            </p>
                        </div>
                        {otherUser.bio && (
                            <p className="text-xs text-base-content/75 bg-base-200/70 rounded-xl px-3 py-2 w-full">
                                {otherUser.bio}
                            </p>
                        )}
                    </div>

                    {/* Details */}
                    <div className="space-y-2.5 text-xs border-t border-base-200 pt-4">
                        <div className="flex items-center gap-2.5 text-base-content/75">
                            <Mail className="size-4 text-base-content/50 shrink-0" />
                            <span className="truncate">{otherUser.email}</span>
                        </div>
                        {otherUser.createdAt && (
                            <div className="flex items-center gap-2.5 text-base-content/75">
                                <Calendar className="size-4 text-base-content/50 shrink-0" />
                                <span>
                                    Joined{" "}
                                    {new Date(otherUser.createdAt).toLocaleDateString([], {
                                        month: "short",
                                        year: "numeric",
                                    })}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Conversation Settings */}
                    <div className="space-y-2 border-t border-base-200 pt-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
                            Conversation Settings
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                updateConversationPreferences(activeConversation._id, {
                                    pinned: !activeConversation.pinned,
                                })
                            }
                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-base-200 text-sm transition-colors"
                        >
                            <span className="flex items-center gap-2.5">
                                <Pin className="size-4 text-base-content/60" />
                                Pin conversation
                            </span>
                            <input
                                type="checkbox"
                                readOnly
                                checked={Boolean(activeConversation.pinned)}
                                className="toggle toggle-xs toggle-primary pointer-events-none"
                            />
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                updateConversationPreferences(activeConversation._id, {
                                    muted: !activeConversation.muted,
                                })
                            }
                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-base-200 text-sm transition-colors"
                        >
                            <span className="flex items-center gap-2.5">
                                {activeConversation.muted ? (
                                    <BellOff className="size-4 text-base-content/60" />
                                ) : (
                                    <Bell className="size-4 text-base-content/60" />
                                )}
                                Mute notifications
                            </span>
                            <input
                                type="checkbox"
                                readOnly
                                checked={Boolean(activeConversation.muted)}
                                className="toggle toggle-xs toggle-primary pointer-events-none"
                            />
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                updateConversationPreferences(activeConversation._id, {
                                    archived: !activeConversation.archived,
                                })
                            }
                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-base-200 text-sm transition-colors"
                        >
                            <span className="flex items-center gap-2.5">
                                <Archive className="size-4 text-base-content/60" />
                                Archive conversation
                            </span>
                            <input
                                type="checkbox"
                                readOnly
                                checked={Boolean(activeConversation.archived)}
                                className="toggle toggle-xs toggle-primary pointer-events-none"
                            />
                        </button>
                    </div>

                    {/* Shared Media */}
                    <div className="space-y-2.5 border-t border-base-200 pt-4">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50 flex items-center gap-1.5">
                                <ImageIcon className="size-3.5" />
                                Shared Media
                            </p>
                            <span className="text-xs text-base-content/50">
                                {sharedMedia.length}
                            </span>
                        </div>

                        {isMediaLoading ? (
                            <div className="grid grid-cols-3 gap-1.5">
                                {[1, 2, 3].map((idx) => (
                                    <div key={idx} className="skeleton aspect-square rounded-lg" />
                                ))}
                            </div>
                        ) : sharedMedia.length === 0 ? (
                            <p className="text-xs text-base-content/50 py-3 text-center bg-base-200/50 rounded-xl">
                                No shared images yet
                            </p>
                        ) : (
                            <div className="grid grid-cols-3 gap-1.5">
                                {sharedMedia.map((item) => (
                                    <button
                                        key={item._id}
                                        type="button"
                                        onClick={() => setPreviewUrl(item.image)}
                                        className="aspect-square rounded-lg overflow-hidden border border-base-300 hover:opacity-90 transition-opacity"
                                        aria-label="View shared image"
                                    >
                                        <img
                                            src={item.image}
                                            alt="Shared media"
                                            loading="lazy"
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {previewUrl && (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setPreviewUrl(null)}
                    className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
                >
                    <button
                        type="button"
                        onClick={() => setPreviewUrl(null)}
                        className="btn btn-circle btn-sm bg-base-100 border-none absolute top-4 right-4"
                        aria-label="Close shared media preview"
                    >
                        <X className="size-4" />
                    </button>
                    <img
                        src={previewUrl}
                        alt="Shared attachment"
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain"
                    />
                </div>
            )}
        </>
    );
};

export default ConversationInfoPanel;
