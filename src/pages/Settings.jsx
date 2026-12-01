import { useState } from "react";
import { useThemeStore } from "../store/useThemeStore";
import { curatedThemes, themes } from "../constants";
import { CheckCheck, ChevronDown, ChevronUp, Send } from "lucide-react";

const previewMessages = [
    { id: 1, content: "Hey! Are we still meeting for coffee at 3?", isSent: false, time: "10:14 AM" },
    { id: 2, content: "Yes! I'm heading out now — see you there.", isSent: true, time: "10:15 AM" },
];

const Settings = () => {
    const { theme, setTheme } = useThemeStore();
    const [showAllThemes, setShowAllThemes] = useState(false);

    const visibleThemes = showAllThemes ? themes : curatedThemes;

    return (
        <div className="min-h-[calc(100vh-3.5rem)] bg-base-200/40 py-8 px-4 sm:px-6">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-base-100 border border-base-300 rounded-2xl p-6 space-y-5 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">Appearance</h1>
                            <p className="text-sm text-base-content/65 mt-0.5">
                                Choose a light or dark look that feels comfortable for your eyes.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowAllThemes((prev) => !prev)}
                            className="btn btn-ghost btn-sm gap-1.5 self-start sm:self-auto"
                        >
                            {showAllThemes ? (
                                <>
                                    Show popular themes
                                    <ChevronUp className="size-4" />
                                </>
                            ) : (
                                <>
                                    Browse all {themes.length} themes
                                    <ChevronDown className="size-4" />
                                </>
                            )}
                        </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                        {visibleThemes.map((item) => {
                            const isActive = theme === item;
                            return (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => setTheme(item)}
                                    aria-pressed={isActive}
                                    className={`group flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all ${
                                        isActive
                                            ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                                            : "border-base-300 hover:bg-base-200/60"
                                    }`}
                                >
                                    <div
                                        className="relative h-8 w-full rounded-lg overflow-hidden border border-base-300/60"
                                        data-theme={item}
                                    >
                                        <div className="absolute inset-0 grid grid-cols-4 gap-px p-1 bg-base-100">
                                            <div className="rounded bg-primary" />
                                            <div className="rounded bg-secondary" />
                                            <div className="rounded bg-accent" />
                                            <div className="rounded bg-neutral" />
                                        </div>
                                    </div>
                                    <span className="text-xs font-medium truncate w-full text-center">
                                        {item.charAt(0).toUpperCase() + item.slice(1)}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Live Theme Preview */}
                <div className="bg-base-100 border border-base-300 rounded-2xl p-6 space-y-4 shadow-xs">
                    <div>
                        <h2 className="text-base font-semibold">Chat Preview</h2>
                        <p className="text-xs text-base-content/60 mt-0.5">
                            See how your conversations will look with the selected theme.
                        </p>
                    </div>

                    <div className="rounded-xl border border-base-300 overflow-hidden bg-base-200/40 p-4 sm:p-6">
                        <div className="max-w-lg mx-auto bg-base-100 rounded-2xl border border-base-300 overflow-hidden shadow-xs">
                            <div className="px-4 py-3 border-b border-base-300 flex items-center gap-3">
                                <div className="size-9 rounded-full bg-primary/15 text-primary flex items-center justify-center font-semibold text-sm">
                                    JD
                                </div>
                                <div>
                                    <h3 className="font-semibold text-sm leading-tight">Jordan Davis</h3>
                                    <p className="text-xs text-success">Online</p>
                                </div>
                            </div>

                            <div className="p-4 space-y-3 bg-base-200/35">
                                {previewMessages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`flex ${msg.isSent ? "justify-end" : "justify-start"}`}
                                    >
                                        <div
                                            className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm ${
                                                msg.isSent
                                                    ? "bg-primary text-primary-content rounded-br-sm"
                                                    : "bg-base-100 border border-base-300 rounded-bl-sm"
                                            }`}
                                        >
                                            <p>{msg.content}</p>
                                            <div
                                                className={`text-[10px] mt-1 flex items-center justify-end gap-1 ${
                                                    msg.isSent
                                                        ? "text-primary-content/75"
                                                        : "text-base-content/50"
                                                }`}
                                            >
                                                <span>{msg.time}</span>
                                                {msg.isSent && <CheckCheck className="size-3.5 text-info" />}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-3 border-t border-base-300 flex items-center gap-2">
                                <input
                                    type="text"
                                    className="input input-bordered input-sm flex-1 rounded-xl"
                                    value="Looks clean and easy to read!"
                                    readOnly
                                    aria-label="Preview message input"
                                />
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm btn-circle"
                                    aria-label="Preview send button"
                                >
                                    <Send className="size-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
