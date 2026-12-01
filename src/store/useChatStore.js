import { create } from "zustand";
import { axiosInstance, getErrorMessage } from "../utils/axios.js";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore.js";

const sortConversations = (list) => {
    return [...list].sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) {
            return a.pinned ? -1 : 1;
        }
        const timeA = new Date(a.lastMessageAt || a.updatedAt || 0).getTime();
        const timeB = new Date(b.lastMessageAt || b.updatedAt || 0).getTime();
        return timeB - timeA;
    });
};

const upsertConversation = (list, updated) => {
    const exists = list.some((item) => item._id === updated._id);
    const next = exists
        ? list.map((item) => (item._id === updated._id ? updated : item))
        : [updated, ...list];
    return sortConversations(next);
};

const appendUniqueMessage = (messages, incoming) => {
    if (!incoming?._id) return messages;
    if (messages.some((m) => m._id === incoming._id)) return messages;
    return [...messages, incoming];
};

let activeHandlers = null;

export const useChatStore = create((set, get) => ({
    conversations: [],
    users: [],
    activeConversation: null,
    messages: [],
    hasMoreMessages: false,
    nextCursor: null,
    sharedMedia: [],
    typingByConversation: {},
    searchQuery: "",
    filterTab: "all", // "all" | "unread" | "pinned" | "archived"
    isConversationsLoading: false,
    isUsersLoading: false,
    isMessagesLoading: false,
    isLoadingOlder: false,
    isSendingMessage: false,
    isMediaLoading: false,
    isInfoPanelOpen: false,

    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setFilterTab: (filterTab) => set({ filterTab }),
    toggleInfoPanel: () => set((state) => ({ isInfoPanelOpen: !state.isInfoPanelOpen })),
    setInfoPanelOpen: (isInfoPanelOpen) => set({ isInfoPanelOpen }),

    clearActiveConversation: () =>
        set({
            activeConversation: null,
            messages: [],
            hasMoreMessages: false,
            nextCursor: null,
            sharedMedia: [],
            isInfoPanelOpen: false,
        }),

    resetChatState: () => {
        get().unsubscribeFromChatEvents();
        set({
            conversations: [],
            users: [],
            activeConversation: null,
            messages: [],
            hasMoreMessages: false,
            nextCursor: null,
            sharedMedia: [],
            typingByConversation: {},
            searchQuery: "",
            filterTab: "all",
            isInfoPanelOpen: false,
        });
    },

    getConversations: async () => {
        set({ isConversationsLoading: true });
        try {
            const res = await axiosInstance.get("/api/v2/conversations");
            const conversations = res.data?.data?.conversations || [];
            set({ conversations: sortConversations(conversations) });
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to load conversations."));
        } finally {
            set({ isConversationsLoading: false });
        }
    },

    getUsers: async (search = "") => {
        set({ isUsersLoading: true });
        try {
            const res = await axiosInstance.get("/api/v2/users", {
                params: search ? { search } : undefined,
            });
            set({ users: res.data?.data?.users || [] });
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to load contacts."));
        } finally {
            set({ isUsersLoading: false });
        }
    },

    selectConversation: async (conversation) => {
        if (!conversation?._id) return;

        set({
            activeConversation: conversation,
            messages: [],
            hasMoreMessages: false,
            nextCursor: null,
            sharedMedia: [],
        });

        const socket = useAuthStore.getState().socket;
        if (socket?.connected) {
            socket.emit("conversation:join", { conversationId: conversation._id });
        }

        await get().getMessages(conversation._id);

        if (conversation.unreadCount > 0) {
            await get().markAsRead(conversation._id);
        }

        if (get().isInfoPanelOpen) {
            get().getSharedMedia(conversation._id);
        }
    },

    openConversationWithUser: async (user) => {
        if (!user?._id) return;

        const existing = get().conversations.find(
            (conv) =>
                conv.type === "direct" &&
                conv.otherParticipant?._id === user._id
        );

        if (existing) {
            await get().selectConversation(existing);
            return;
        }

        try {
            const res = await axiosInstance.post(`/api/v2/conversations/direct/${user._id}`);
            const conversation = res.data?.data?.conversation;
            if (conversation) {
                set((state) => ({
                    conversations: upsertConversation(state.conversations, conversation),
                }));
                await get().selectConversation(conversation);
            }
        } catch (error) {
            toast.error(getErrorMessage(error, "Could not open conversation."));
        }
    },

    getMessages: async (conversationId) => {
        set({ isMessagesLoading: true });
        try {
            const res = await axiosInstance.get(`/api/v2/messages/${conversationId}`, {
                params: { limit: 40 },
            });
            const data = res.data?.data || {};
            set({
                messages: data.messages || [],
                hasMoreMessages: Boolean(data.hasMore),
                nextCursor: data.nextCursor || null,
            });
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to load messages."));
        } finally {
            set({ isMessagesLoading: false });
        }
    },

    loadOlderMessages: async () => {
        const { activeConversation, nextCursor, hasMoreMessages, isLoadingOlder } = get();
        if (!activeConversation?._id || !nextCursor || !hasMoreMessages || isLoadingOlder) {
            return;
        }

        set({ isLoadingOlder: true });
        try {
            const res = await axiosInstance.get(
                `/api/v2/messages/${activeConversation._id}`,
                { params: { before: nextCursor, limit: 40 } }
            );
            const data = res.data?.data || {};
            const older = data.messages || [];

            set((state) => {
                const existingIds = new Set(state.messages.map((m) => m._id));
                const filteredOlder = older.filter((m) => !existingIds.has(m._id));
                return {
                    messages: [...filteredOlder, ...state.messages],
                    hasMoreMessages: Boolean(data.hasMore),
                    nextCursor: data.nextCursor || null,
                };
            });
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to load older messages."));
        } finally {
            set({ isLoadingOlder: false });
        }
    },

    sendMessage: async ({ text, image }) => {
        const { activeConversation } = get();
        if (!activeConversation?._id) return false;

        set({ isSendingMessage: true });
        try {
            const res = await axiosInstance.post(
                `/api/v2/messages/${activeConversation._id}`,
                { text, image }
            );
            const message = res.data?.data?.message;
            if (message) {
                set((state) => ({
                    messages: appendUniqueMessage(state.messages, message),
                }));
                if (image && get().isInfoPanelOpen) {
                    get().getSharedMedia(activeConversation._id);
                }
            }
            return true;
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to send message."));
            return false;
        } finally {
            set({ isSendingMessage: false });
        }
    },

    updateConversationPreferences: async (conversationId, preferences) => {
        try {
            const res = await axiosInstance.patch(
                `/api/v2/conversations/${conversationId}/preferences`,
                preferences
            );
            const updated = res.data?.data?.conversation;
            if (updated) {
                set((state) => ({
                    conversations: upsertConversation(state.conversations, updated),
                    activeConversation:
                        state.activeConversation?._id === updated._id
                            ? updated
                            : state.activeConversation,
                }));
            }
            return true;
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to update conversation."));
            return false;
        }
    },

    markAsRead: async (conversationId) => {
        try {
            const res = await axiosInstance.post(
                `/api/v2/conversations/${conversationId}/read`
            );
            const updated = res.data?.data?.conversation;
            if (updated) {
                set((state) => ({
                    conversations: upsertConversation(state.conversations, updated),
                    activeConversation:
                        state.activeConversation?._id === updated._id
                            ? updated
                            : state.activeConversation,
                }));
            }
        } catch {
            // Non-blocking background read sync
        }
    },

    getSharedMedia: async (conversationId) => {
        if (!conversationId) return;
        set({ isMediaLoading: true });
        try {
            const res = await axiosInstance.get(`/api/v2/conversations/${conversationId}/media`);
            set({ sharedMedia: res.data?.data?.media || [] });
        } catch {
            set({ sharedMedia: [] });
        } finally {
            set({ isMediaLoading: false });
        }
    },

    emitTyping: (isTyping) => {
        const socket = useAuthStore.getState().socket;
        const conversationId = get().activeConversation?._id;
        if (!socket?.connected || !conversationId) return;

        socket.emit(isTyping ? "typing:start" : "typing:stop", { conversationId });
    },

    updateUserLastSeen: (userId, lastSeen) => {
        set((state) => ({
            users: state.users.map((u) =>
                u._id === userId ? { ...u, lastSeen } : u
            ),
            conversations: state.conversations.map((conv) => {
                if (conv.otherParticipant?._id !== userId) return conv;
                return {
                    ...conv,
                    otherParticipant: { ...conv.otherParticipant, lastSeen },
                };
            }),
            activeConversation:
                state.activeConversation?.otherParticipant?._id === userId
                    ? {
                          ...state.activeConversation,
                          otherParticipant: {
                              ...state.activeConversation.otherParticipant,
                              lastSeen,
                          },
                      }
                    : state.activeConversation,
        }));
    },

    subscribeToChatEvents: () => {
        const socket = useAuthStore.getState().socket;
        if (!socket) return;

        get().unsubscribeFromChatEvents();

        const onNewMessage = (newMessage) => {
            const { activeConversation } = get();
            const currentUserId = useAuthStore.getState().authUser?._id;
            const belongsToActive =
                activeConversation &&
                (newMessage.conversationId === activeConversation._id ||
                    (!newMessage.conversationId &&
                        activeConversation.otherParticipant?._id === newMessage.senderId));

            if (belongsToActive) {
                set((state) => ({
                    messages: appendUniqueMessage(state.messages, newMessage),
                }));

                if (newMessage.senderId !== currentUserId && activeConversation?._id) {
                    get().markAsRead(activeConversation._id);
                }

                if (newMessage.image && get().isInfoPanelOpen && activeConversation?._id) {
                    get().getSharedMedia(activeConversation._id);
                }
            }
        };

        const onConversationUpdated = (updatedConv) => {
            if (!updatedConv?._id) return;
            set((state) => ({
                conversations: upsertConversation(state.conversations, updatedConv),
                activeConversation:
                    state.activeConversation?._id === updatedConv._id
                        ? updatedConv
                        : state.activeConversation,
            }));
        };

        const onTypingStart = ({ conversationId, userId, fullName }) => {
            if (!conversationId || !userId) return;
            set((state) => ({
                typingByConversation: {
                    ...state.typingByConversation,
                    [conversationId]: {
                        ...(state.typingByConversation[conversationId] || {}),
                        [userId]: fullName || "Someone",
                    },
                },
            }));
        };

        const onTypingStop = ({ conversationId, userId }) => {
            if (!conversationId || !userId) return;
            set((state) => {
                const current = { ...(state.typingByConversation[conversationId] || {}) };
                delete current[userId];
                return {
                    typingByConversation: {
                        ...state.typingByConversation,
                        [conversationId]: current,
                    },
                };
            });
        };

        const onMessagesRead = ({ conversationId, userId, readAt }) => {
            const active = get().activeConversation;
            if (!active || active._id !== conversationId) return;

            set((state) => ({
                messages: state.messages.map((msg) => {
                    if (msg.senderId === userId) return msg;
                    const alreadyRead = (msg.readBy || []).some((r) => r.userId === userId);
                    if (alreadyRead) return msg;
                    return {
                        ...msg,
                        readBy: [...(msg.readBy || []), { userId, readAt }],
                    };
                }),
            }));
        };

        activeHandlers = {
            socket,
            onNewMessage,
            onConversationUpdated,
            onTypingStart,
            onTypingStop,
            onMessagesRead,
        };

        socket.on("newMessage", onNewMessage);
        socket.on("conversation:updated", onConversationUpdated);
        socket.on("typing:start", onTypingStart);
        socket.on("typing:stop", onTypingStop);
        socket.on("messages:read", onMessagesRead);
    },

    unsubscribeFromChatEvents: () => {
        if (!activeHandlers) return;
        const {
            socket,
            onNewMessage,
            onConversationUpdated,
            onTypingStart,
            onTypingStop,
            onMessagesRead,
        } = activeHandlers;

        socket.off("newMessage", onNewMessage);
        socket.off("conversation:updated", onConversationUpdated);
        socket.off("typing:start", onTypingStart);
        socket.off("typing:stop", onTypingStop);
        socket.off("messages:read", onMessagesRead);
        activeHandlers = null;
    },
}));
