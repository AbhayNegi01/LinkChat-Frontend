import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";

const EMOJI_GROUPS = [
    {
        label: "Smileys",
        emojis: [
            { char: "😀", tags: "grin happy smile" },
            { char: "😄", tags: "laugh happy joy" },
            { char: "😊", tags: "blush smile warm" },
            { char: "😉", tags: "wink" },
            { char: "😍", tags: "love heart eyes" },
            { char: "🥳", tags: "party celebrate" },
            { char: "😎", tags: "cool sunglasses" },
            { char: "🤔", tags: "think hmm" },
            { char: "😅", tags: "sweat nervous" },
            { char: "😂", tags: "lol tears laugh" },
            { char: "🥹", tags: "touched emotional" },
            { char: "😴", tags: "sleep tired" },
            { char: "🤯", tags: "mind blown" },
            { char: "🙏", tags: "thanks please pray" },
            { char: "🙌", tags: "celebrate hands" },
            { char: "👏", tags: "clap bravo" },
        ],
    },
    {
        label: "Gestures & Hearts",
        emojis: [
            { char: "👍", tags: "thumbs up ok good" },
            { char: "👎", tags: "thumbs down no" },
            { char: "👌", tags: "ok perfect" },
            { char: "✌️", tags: "peace victory" },
            { char: "🤝", tags: "handshake deal" },
            { char: "💪", tags: "strong muscle" },
            { char: "❤️", tags: "red heart love" },
            { char: "🩵", tags: "blue heart" },
            { char: "🔥", tags: "fire hot lit" },
            { char: "✨", tags: "sparkles magic" },
            { char: "💯", tags: "100 percent" },
            { char: "🎉", tags: "confetti party" },
        ],
    },
    {
        label: "Work & Objects",
        emojis: [
            { char: "🚀", tags: "rocket launch ship" },
            { char: "💻", tags: "laptop code dev" },
            { char: "📌", tags: "pin" },
            { char: "📝", tags: "note write" },
            { char: "📅", tags: "calendar schedule" },
            { char: "⏰", tags: "alarm time" },
            { char: "☕", tags: "coffee break" },
            { char: "✅", tags: "check done" },
            { char: "❌", tags: "cross error no" },
            { char: "⚡", tags: "lightning fast" },
            { char: "🎧", tags: "headphones music" },
            { char: "📷", tags: "camera photo" },
        ],
    },
];

const EmojiPicker = ({ onSelect, onClose }) => {
    const [query, setQuery] = useState("");
    const containerRef = useRef(null);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose?.();
        };
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                onClose?.();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [onClose]);

    const filteredGroups = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return EMOJI_GROUPS;
        return EMOJI_GROUPS.map((group) => ({
            ...group,
            emojis: group.emojis.filter((item) => item.tags.includes(q)),
        })).filter((group) => group.emojis.length > 0);
    }, [query]);

    return (
        <div
            ref={containerRef}
            role="dialog"
            aria-label="Emoji picker"
            className="w-72 bg-base-100 border border-base-300 rounded-xl shadow-xl p-3 space-y-2.5 z-30"
        >
            <div className="relative">
                <Search className="size-3.5 text-base-content/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search emoji..."
                    aria-label="Search emoji"
                    className="input input-bordered input-xs w-full pl-8 h-8 text-xs"
                />
            </div>

            <div className="max-h-52 overflow-y-auto space-y-2.5 pr-1">
                {filteredGroups.length === 0 ? (
                    <p className="text-xs text-base-content/50 text-center py-4">
                        No matching emojis
                    </p>
                ) : (
                    filteredGroups.map((group) => (
                        <div key={group.label}>
                            <p className="text-[11px] font-medium text-base-content/50 mb-1">
                                {group.label}
                            </p>
                            <div className="grid grid-cols-8 gap-1">
                                {group.emojis.map((item) => (
                                    <button
                                        key={item.char}
                                        type="button"
                                        onClick={() => onSelect(item.char)}
                                        className="h-8 w-8 rounded-lg hover:bg-base-200 flex items-center justify-center text-lg transition-colors"
                                        aria-label={`Insert ${item.tags}`}
                                    >
                                        {item.char}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default EmojiPicker;
