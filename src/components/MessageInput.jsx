import { useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { Image, Loader2, Send, Smile, X } from "lucide-react";
import toast from "react-hot-toast";
import EmojiPicker from "./EmojiPicker";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const MessageInput = () => {
    const [text, setText] = useState("");
    const [imagePreview, setImagePreview] = useState(null);
    const [imageName, setImageName] = useState("");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const fileInputRef = useRef(null);
    const textareaRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const isTypingRef = useRef(false);

    const { sendMessage, isSendingMessage, emitTyping, activeConversation } = useChatStore();

    useEffect(() => {
        setText("");
        setImagePreview(null);
        setImageName("");
        setShowEmojiPicker(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }
        return () => {
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            if (isTypingRef.current) {
                emitTyping(false);
                isTypingRef.current = false;
            }
        };
    }, [activeConversation?._id, emitTyping]);

    const processImageFile = (file) => {
        if (!file) return;
        if (!ALLOWED_TYPES.includes(file.type)) {
            toast.error("Please select a JPEG, PNG, WebP, or GIF image.");
            return;
        }
        if (file.size > MAX_IMAGE_BYTES) {
            toast.error("Image must be 8MB or smaller.");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
            setImageName(file.name || "Image");
        };
        reader.readAsDataURL(file);
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        processImageFile(file);
    };

    const handlePaste = (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;
        for (const item of items) {
            if (item.type.startsWith("image/")) {
                const file = item.getAsFile();
                if (file) {
                    e.preventDefault();
                    processImageFile(file);
                    break;
                }
            }
        }
    };

    const removeImage = () => {
        setImagePreview(null);
        setImageName("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const stopTypingNow = () => {
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }
        if (isTypingRef.current) {
            isTypingRef.current = false;
            emitTyping(false);
        }
    };

    const handleTextChange = (e) => {
        const val = e.target.value;
        setText(val);

        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 128)}px`;
        }

        if (val.trim()) {
            if (!isTypingRef.current) {
                isTypingRef.current = true;
                emitTyping(true);
            }
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => {
                stopTypingNow();
            }, 1800);
        } else {
            stopTypingNow();
        }
    };

    const handleEmojiSelect = (emoji) => {
        setText((prev) => `${prev}${emoji}`);
        textareaRef.current?.focus();
    };

    const submitMessage = async () => {
        const cleanText = text.trim();
        if ((!cleanText && !imagePreview) || isSendingMessage) return;

        stopTypingNow();
        setShowEmojiPicker(false);

        const ok = await sendMessage({
            text: cleanText,
            image: imagePreview,
        });

        if (ok) {
            setText("");
            setImagePreview(null);
            setImageName("");
            if (fileInputRef.current) fileInputRef.current.value = "";
            if (textareaRef.current) {
                textareaRef.current.style.height = "auto";
            }
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        submitMessage();
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submitMessage();
        }
    };

    return (
        <div className="relative shrink-0 border-t border-base-300 bg-base-100 px-3 py-2.5 sm:px-4 sm:py-3">
            {showEmojiPicker && (
                <div className="absolute bottom-full left-3 mb-2 z-30">
                    <EmojiPicker
                        onSelect={handleEmojiSelect}
                        onClose={() => setShowEmojiPicker(false)}
                    />
                </div>
            )}

            {imagePreview && (
                <div className="mb-2.5 flex items-center gap-3 bg-base-200/70 border border-base-300 rounded-xl p-2 w-fit max-w-full">
                    <div className="relative shrink-0">
                        <img
                            src={imagePreview}
                            alt="Selected attachment preview"
                            className="size-14 object-cover rounded-lg border border-base-300"
                        />
                        <button
                            onClick={removeImage}
                            className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-base-100 border border-base-300 shadow-sm flex items-center justify-center hover:bg-base-200"
                            type="button"
                            aria-label="Remove attached image"
                        >
                            <X className="size-3" />
                        </button>
                    </div>
                    <div className="min-w-0 pr-2">
                        <p className="text-xs font-medium truncate max-w-[180px]">{imageName}</p>
                        <p className="text-[11px] text-base-content/50">Ready to send</p>
                    </div>
                </div>
            )}

            <form onSubmit={handleFormSubmit} className="flex items-end gap-2">
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                />

                <div className="flex items-center gap-1 shrink-0 h-[42px]">
                    <button
                        type="button"
                        onClick={() => setShowEmojiPicker((prev) => !prev)}
                        className={`btn btn-ghost btn-sm btn-circle ${
                            showEmojiPicker ? "text-primary bg-primary/10" : "text-base-content/60"
                        }`}
                        aria-label="Toggle emoji picker"
                        title="Add emoji"
                    >
                        <Smile className="size-5" />
                    </button>

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className={`btn btn-ghost btn-sm btn-circle ${
                            imagePreview ? "text-primary bg-primary/10" : "text-base-content/60"
                        }`}
                        aria-label="Attach photo"
                        title="Attach photo"
                    >
                        <Image className="size-5" />
                    </button>
                </div>

                <div className="flex-1 min-w-0">
                    <textarea
                        ref={textareaRef}
                        rows={1}
                        value={text}
                        onChange={handleTextChange}
                        onKeyDown={handleKeyDown}
                        onPaste={handlePaste}
                        onBlur={stopTypingNow}
                        placeholder="Type a message..."
                        aria-label="Message input"
                        className="textarea textarea-bordered block w-full min-h-[42px] max-h-32 py-2.5 px-3.5 text-sm leading-snug resize-none rounded-2xl focus:outline-none focus:border-primary"
                    />
                </div>

                <button
                    type="submit"
                    disabled={(!text.trim() && !imagePreview) || isSendingMessage}
                    className="btn btn-primary btn-circle btn-sm size-[42px] shrink-0"
                    aria-label="Send message"
                    title="Send message"
                >
                    {isSendingMessage ? (
                        <Loader2 className="size-4 animate-spin" />
                    ) : (
                        <Send className="size-4" />
                    )}
                </button>
            </form>
        </div>
    );
};

export default MessageInput;
