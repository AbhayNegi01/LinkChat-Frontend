export function formatMessageTime(date) {
    if (!date) return "";
    return new Date(date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function formatConversationTime(date) {
    if (!date) return "";
    const target = new Date(date);
    const now = new Date();

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTarget = new Date(
        target.getFullYear(),
        target.getMonth(),
        target.getDate()
    );
    const diffDays = Math.round((startOfToday - startOfTarget) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        return formatMessageTime(target);
    }
    if (diffDays === 1) {
        return "Yesterday";
    }
    if (diffDays < 7) {
        return target.toLocaleDateString([], { weekday: "short" });
    }
    return target.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function formatDateDivider(date) {
    if (!date) return "";
    const target = new Date(date);
    const now = new Date();

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTarget = new Date(
        target.getFullYear(),
        target.getMonth(),
        target.getDate()
    );
    const diffDays = Math.round((startOfToday - startOfTarget) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";

    return target.toLocaleDateString([], {
        month: "long",
        day: "numeric",
        year: target.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
}

export function formatLastSeen(date) {
    if (!date) return "Offline";
    const target = new Date(date);
    const diffMs = Date.now() - target.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Last seen just now";
    if (diffMins < 60) return `Last seen ${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Last seen ${diffHours}h ago`;

    return `Last seen ${formatConversationTime(target)}`;
}
