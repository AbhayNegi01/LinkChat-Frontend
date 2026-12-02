import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Archive,
    ArchiveRestore,
    Image as ImageIcon,
    LogOut,
    MessageCircleHeart,
    Pin,
    Search,
    Settings,
    User,
    X,
} from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./SidebarSkeleton";
import { formatConversationTime } from "../utils/formatTime";

const Sidebar = () => {
    const {
        conversations,
        users,
        activeConversation,
        selectConversation,
        openConversationWithUser,
        getConversations,
        getUsers,
        isConversationsLoading,
        isUsersLoading,
        searchQuery,
        setSearchQuery,
        filterTab,
        setFilterTab,
        typingByConversation,
        updateConversationPreferences,
    } = useChatStore();

    const { authUser, onlineUsers, openLogoutModal } = useAuthStore();
    const [showOnlineOnly, setShowOnlineOnly] = useState(false);

    useEffect(() => {
        if (!authUser) return;
        getConversations();
        getUsers();
    }, [authUser, getConversations, getUsers]);

    const otherOnlineCount = useMemo(() => {
        if (!authUser?._id) return 0;
        return onlineUsers.filter((id) => id !== authUser._id).length;
    }, [onlineUsers, authUser?._id]);

    const totalUnreadCount = useMemo(() => {
        return conversations.reduce(
            (sum, conv) => (!conv.archived ? sum + (conv.unreadCount || 0) : sum),
            0
        );
    }, [conversations]);

    const filteredConversations = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return conversations.filter((conv) => {
            if (filterTab === "archived") {
                if (!conv.archived) return false;
            } else {
                if (conv.archived) return false;
                if (filterTab === "unread" && !(conv.unreadCount > 0)) return false;
                if (filterTab === "pinned" && !conv.pinned) return false;
            }

            const other = conv.otherParticipant;
            if (showOnlineOnly && (!other || !onlineUsers.includes(other._id))) {
                return false;
            }

            if (q) {
                const nameMatch = other?.fullName?.toLowerCase().includes(q);
                const emailMatch = other?.email?.toLowerCase().includes(q);
                const textMatch = conv.lastMessage?.text?.toLowerCase().includes(q);
                return Boolean(nameMatch || emailMatch || textMatch);
            }

            return true;
        });
    }, [conversations, filterTab, showOnlineOnly, onlineUsers, searchQuery]);

    const discoverableContacts = useMemo(() => {
        if (filterTab === "archived" || filterTab === "unread" || filterTab === "pinned") {
            return [];
        }
        const existingPartnerIds = new Set(
            conversations
                .map((c) => c.otherParticipant?._id)
                .filter(Boolean)
        );
        const q = searchQuery.trim().toLowerCase();

        return users.filter((user) => {
            if (existingPartnerIds.has(user._id)) return false;
            if (showOnlineOnly && !onlineUsers.includes(user._id)) return false;
            if (q) {
                return (
                    user.fullName?.toLowerCase().includes(q) ||
                    user.email?.toLowerCase().includes(q)
                );
            }
            return true;
        });
    }, [users, conversations, filterTab, showOnlineOnly, onlineUsers, searchQuery]);

    if (!authUser) return null;

    const isInitialLoad =
        (isConversationsLoading || isUsersLoading) &&
        conversations.length === 0 &&
        users.length === 0;

    if (isInitialLoad) {
        return <SidebarSkeleton />;
    }

    return (
        <aside
            aria-label="Conversations sidebar"
            className={`${
                activeConversation ? "hidden md:flex" : "flex"
            } w-full md:w-80 lg:w-96 h-full min-h-0 overflow-hidden border-r border-base-300 bg-base-100 flex-col shrink-0`}
        >
            {/* Top Brand & Utility Bar */}
            <div className="h-16 px-4 border-b border-base-300 flex items-center justify-between shrink-0">
                <Link
                    to="/"
                    className="flex items-center gap-2.5 hover:opacity-85 transition-opacity"
                >
                    <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <MessageCircleHeart className="size-5" />
                    </div>
                    <div>
                        <h1 className="font-bold text-base leading-none tracking-tight">
                            LinkChat
                        </h1>
                        <span className="text-[11px] text-base-content/55">
                            {otherOnlineCount} online
                        </span>
                    </div>
                </Link>

                <div className="flex items-center gap-1">
                    <Link
                        to="/profile"
                        className="btn btn-ghost btn-sm btn-circle text-base-content/70"
                        aria-label="Your profile"
                        title="Profile"
                    >
                        <User className="size-4" />
                    </Link>
                    <Link
                        to="/settings"
                        className="btn btn-ghost btn-sm btn-circle text-base-content/70"
                        aria-label="Theme and settings"
                        title="Settings"
                    >
                        <Settings className="size-4" />
                    </Link>
                    <button
                        type="button"
                        onClick={openLogoutModal}
                        className="btn btn-ghost btn-sm btn-circle text-base-content/70 hover:text-error"
                        aria-label="Log out"
                        title="Logout"
                    >
                        <LogOut className="size-4" />
                    </button>
                </div>
            </div>

            {/* Current User Strip */}
            <Link
                to="/profile"
                className="px-4 py-2.5 border-b border-base-200 bg-base-200/35 flex items-center justify-between hover:bg-base-200/70 transition-colors shrink-0"
            >
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative shrink-0">
                        <img
                            src={authUser.profilePic || "/avatar.png"}
                            alt={authUser.fullName}
                            className="size-9 rounded-full object-cover border border-base-300"
                        />
                        <span className="absolute bottom-0 right-0 size-2.5 bg-success rounded-full ring-2 ring-base-100" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{authUser.fullName}</p>
                        <p className="text-[11px] text-base-content/60 truncate">
                            {authUser.bio || "Active"}
                        </p>
                    </div>
                </div>
                <span className="text-[11px] font-medium text-primary shrink-0">Edit</span>
            </Link>

            {/* Search & Filters */}
            <div className="p-3 space-y-2.5 border-b border-base-200 shrink-0">
                <div className="relative">
                    <Search className="size-4 text-base-content/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search chats or people..."
                        aria-label="Search chats or people"
                        className="input input-bordered input-sm w-full pl-9 pr-8 h-9 rounded-xl text-sm bg-base-200/50 focus:bg-base-100"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                            aria-label="Clear search"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </div>

                <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1 flex-wrap">
                        {[
                            { id: "all", label: "All" },
                            {
                                id: "unread",
                                label: totalUnreadCount > 0 ? `Unread (${totalUnreadCount})` : "Unread",
                            },
                            { id: "pinned", label: "Pinned" },
                            { id: "archived", label: "Archived" },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setFilterTab(tab.id)}
                                className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                                    filterTab === tab.id
                                        ? "bg-primary text-primary-content"
                                        : "bg-base-200/70 text-base-content/70 hover:bg-base-200"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowOnlineOnly((prev) => !prev)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors shrink-0 ${
                            showOnlineOnly
                                ? "border-success/50 bg-success/10 text-success"
                                : "border-base-300 text-base-content/60 hover:bg-base-200"
                        }`}
                        aria-pressed={showOnlineOnly}
                        title="Show online contacts only"
                    >
                        Online
                    </button>
                </div>
            </div>

            {/* Conversation & Contact List */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-base-200/60">
                {filteredConversations.map((conv) => {
                    const other = conv.otherParticipant;
                    if (!other) return null;

                    const isSelected = activeConversation?._id === conv._id;
                    const isOnline = onlineUsers.includes(other._id);
                    const typingMap = typingByConversation[conv._id] || {};
                    const isTyping = Object.keys(typingMap).some(
                        (uid) => uid !== authUser._id
                    );

                    const lastMsg = conv.lastMessage;
                    const isMine = lastMsg?.senderId === authUser._id;

                    return (
                        <div
                            key={conv._id}
                            className={`group relative flex items-center gap-3 px-3.5 py-3 transition-colors cursor-pointer ${
                                isSelected
                                    ? "bg-primary/10 border-l-2 border-l-primary"
                                    : "hover:bg-base-200/60"
                            }`}
                            onClick={() => selectConversation(conv)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    selectConversation(conv);
                                }
                            }}
                        >
                            <div className="relative shrink-0">
                                <img
                                    src={other.profilePic || "/avatar.png"}
                                    alt={other.fullName}
                                    className="size-11 rounded-full object-cover border border-base-300"
                                />
                                {isOnline && (
                                    <span className="absolute bottom-0 right-0 size-3 bg-success rounded-full ring-2 ring-base-100" />
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <span className="font-semibold text-sm truncate">
                                            {other.fullName}
                                        </span>
                                        {conv.pinned && (
                                            <Pin
                                                className="size-3 text-primary shrink-0"
                                                aria-label="Pinned"
                                            />
                                        )}
                                    </div>
                                    <span className="text-[11px] text-base-content/50 shrink-0">
                                        {formatConversationTime(
                                            lastMsg?.createdAt || conv.lastMessageAt
                                        )}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 mt-0.5">
                                    <p className="text-xs text-base-content/65 truncate flex items-center gap-1">
                                        {isTyping ? (
                                            <span className="text-primary font-medium">
                                                Typing...
                                            </span>
                                        ) : lastMsg ? (
                                            lastMsg.deletedForEveryone ? (
                                                <span className="text-base-content/45">
                                                    Message deleted
                                                </span>
                                            ) : lastMsg.deletedForMe ? (
                                                <span className="text-base-content/45">
                                                    Message removed
                                                </span>
                                            ) : (
                                                <>
                                                    {isMine && (
                                                        <span className="text-base-content/50">
                                                            You:
                                                        </span>
                                                    )}
                                                    {(lastMsg.image ||
                                                        lastMsg.attachments?.some(
                                                            (a) => a.resourceType === "image"
                                                        )) &&
                                                        !lastMsg.text && (
                                                            <span className="inline-flex items-center gap-1">
                                                                <ImageIcon className="size-3" />
                                                                Photo
                                                            </span>
                                                        )}
                                                    {lastMsg.attachments?.some(
                                                        (a) => a.resourceType === "raw"
                                                    ) &&
                                                        !lastMsg.text && (
                                                            <span className="truncate">
                                                                {lastMsg.attachments[0].name}
                                                            </span>
                                                        )}
                                                    {lastMsg.text && (
                                                        <span className="truncate">
                                                            {lastMsg.text}
                                                        </span>
                                                    )}
                                                </>
                                            )
                                        ) : (
                                            <span className="text-base-content/45">
                                                Start a conversation
                                            </span>
                                        )}
                                    </p>

                                    <div className="flex items-center gap-1 shrink-0">
                                        {conv.unreadCount > 0 && (
                                            <span className="badge badge-primary badge-xs h-5 min-w-5 px-1.5 font-semibold">
                                                {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
                                            </span>
                                        )}

                                        <div className="hidden group-hover:flex group-focus-within:flex items-center gap-0.5 absolute right-2.5 bottom-2 bg-base-100/95 border border-base-300/70 rounded-lg px-0.5 shadow-xs">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    updateConversationPreferences(conv._id, {
                                                        pinned: !conv.pinned,
                                                    });
                                                }}
                                                className="btn btn-ghost btn-xs btn-circle"
                                                aria-label={conv.pinned ? "Unpin" : "Pin"}
                                                title={conv.pinned ? "Unpin" : "Pin"}
                                            >
                                                <Pin className="size-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    updateConversationPreferences(conv._id, {
                                                        archived: !conv.archived,
                                                    });
                                                }}
                                                className="btn btn-ghost btn-xs btn-circle"
                                                aria-label={conv.archived ? "Unarchive" : "Archive"}
                                                title={conv.archived ? "Unarchive" : "Archive"}
                                            >
                                                {conv.archived ? (
                                                    <ArchiveRestore className="size-3.5" />
                                                ) : (
                                                    <Archive className="size-3.5" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {discoverableContacts.length > 0 && (
                    <div className="pt-2">
                        <p className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-base-content/50 bg-base-200/40">
                            All Contacts
                        </p>
                        {discoverableContacts.map((user) => {
                            const isOnline = onlineUsers.includes(user._id);
                            return (
                                <button
                                    key={user._id}
                                    type="button"
                                    onClick={() => openConversationWithUser(user)}
                                    className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-base-200/60 transition-colors text-left"
                                >
                                    <div className="relative shrink-0">
                                        <img
                                            src={user.profilePic || "/avatar.png"}
                                            alt={user.fullName}
                                            className="size-10 rounded-full object-cover border border-base-300"
                                        />
                                        {isOnline && (
                                            <span className="absolute bottom-0 right-0 size-2.5 bg-success rounded-full ring-2 ring-base-100" />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-sm truncate">
                                            {user.fullName}
                                        </p>
                                        <p className="text-xs text-base-content/55 truncate">
                                            {isOnline ? "Online" : user.bio || user.email}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}

                {filteredConversations.length === 0 && discoverableContacts.length === 0 && (
                    <div className="p-8 text-center space-y-1.5">
                        <p className="text-sm font-medium text-base-content/75">
                            No conversations found
                        </p>
                        <p className="text-xs text-base-content/50">
                            {searchQuery
                                ? "Try searching by another name or email."
                                : filterTab === "archived"
                                ? "Archived conversations will appear here."
                                : filterTab === "unread"
                                ? "You're all caught up!"
                                : "No contacts match the active filter."}
                        </p>
                    </div>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
