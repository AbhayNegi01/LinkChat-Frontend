import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore.js";
import {
    ChatContainer,
    ConversationInfoPanel,
    ForwardModal,
    NoChatSelected,
    Sidebar,
} from "../components";
import { useAuthStore } from "../store/useAuthStore.js";

const Home = () => {
    const {
        activeConversation,
        isInfoPanelOpen,
        setInfoPanelOpen,
        clearActiveConversation,
        subscribeToChatEvents,
        unsubscribeFromChatEvents,
    } = useChatStore();
    const { authUser, socket } = useAuthStore();

    useEffect(() => {
        if (!socket) return;
        subscribeToChatEvents();
        return () => unsubscribeFromChatEvents();
    }, [socket, subscribeToChatEvents, unsubscribeFromChatEvents]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key !== "Escape") return;
            if (isInfoPanelOpen) {
                setInfoPanelOpen(false);
                return;
            }
            const tag = document.activeElement?.tagName?.toLowerCase();
            if (tag !== "input" && tag !== "textarea" && activeConversation) {
                clearActiveConversation();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [
        isInfoPanelOpen,
        setInfoPanelOpen,
        activeConversation,
        clearActiveConversation,
    ]);

    if (!authUser) return null;

    return (
        <div className="h-full w-full overflow-hidden flex bg-base-100">
            <Sidebar />
            {activeConversation ? <ChatContainer /> : <NoChatSelected />}
            <ConversationInfoPanel />
            <ForwardModal />
        </div>
    );
};

export default Home;
