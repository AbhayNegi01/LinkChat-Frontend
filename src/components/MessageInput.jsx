import { useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import {
    Check,
    FileText,
    Loader2,
    Paperclip,
    Pencil,
    Reply,
    Send,
    Smile,
    X,
} from "lucide-react";
import toast from "react-hot-toast";
import EmojiPicker from "./EmojiPicker";
import { useAuthStore } from "../store/useAuthStore";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_FILES = 5;
const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
]);
const ALLOWED_DOCUMENT_TYPES = new Set([
    "application/pdf",
    "text/plain",
    "text/csv",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/zip",
    "application/x-zip-compressed",
]);

const formatFileSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
    });

const MessageInput = () => {
    const [text, setText] = useState("");
    const [pendingFiles, setPendingFiles] = useState([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const fileInputRef = useRef(null);
    const textareaRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const isTypingRef = useRef(false);

    const {
        sendMessage,
        editMessage,
        isSendingMessage,
        emitTyping,
        activeConversation,
        replyingTo,
        clearReplyingTo,
        editingMessage,
        clearEditingMessage,
    } = useChatStore();
    const { authUser } = useAuthStore();

    useEffect(() => {
        setText("");
        setPendingFiles([]);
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

    useEffect(() => {
        if (editingMessage) {
            setText(editingMessage.text || "");
            setPendingFiles([]);
            setTimeout(() => {
                if (textareaRef.current) {
                    textareaRef.current.focus();
                    textareaRef.current.style.height = "auto";
                    textareaRef.current.style.height = `${Math.min(
                        textareaRef.current.scrollHeight,
                        128
                    )}px`;
                }
            }, 0);
        }
    }, [editingMessage]);

    useEffect(() => {
        if (replyingTo) {
            textareaRef.current?.focus();
        }
    }, [replyingTo]);

    const addFiles = async (fileList) => {
        const files = Array.from(fileList || []);
        if (files.length === 0) return;

        if (pendingFiles.length + files.length > MAX_FILES) {
            toast.error(`You can attach up to ${MAX_FILES} files per message.`);
            return;
        }

        const nextAttachments = [];
        for (const file of files) {
            const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
            const isDoc = ALLOWED_DOCUMENT_TYPES.has(file.type);

            if (!isImage && !isDoc) {
                toast.error(`"${file.name}" is not a supported photo or document type.`);
                continue;
            }
            if (file.size > MAX_FILE_BYTES) {
                toast.error(`"${file.name}" exceeds the 8MB file limit.`);
                continue;
            }

            try {
                const dataUrl = await readFileAsDataUrl(file);
                nextAttachments.push({
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                    dataUrl,
                    name: file.name || (isImage ? "Photo" : "Document"),
                    mimeType: file.type,
                    size: file.size,
                    isImage,
                });
            } catch {
                toast.error(`Could not read "${file.name}".`);
            }
        }

        if (nextAttachments.length > 0) {
            setPendingFiles((prev) => [...prev, ...nextAttachments]);
        }
    };

    const handleFileChange = async (e) => {
        await addFiles(e.target.files);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handlePaste = async (e) => {
        const items = e.clipboardData?.items;
        if (!items || editingMessage) return;
        const pastedFiles = [];
        for (const item of items) {
            if (item.type.startsWith("image/")) {
                const file = item.getAsFile();
                if (file) pastedFiles.push(file);
            }
        }
        if (pastedFiles.length > 0) {
            e.preventDefault();
            await addFiles(pastedFiles);
        }
    };

    const removePendingFile = (id) => {
        setPendingFiles((prev) => prev.filter((item) => item.id !== id));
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
            textareaRef.current.style.height = `${Math.min(
                textareaRef.current.scrollHeight,
                128
            )}px`;
        }

        if (editingMessage) return;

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

    const handleCancelMode = () => {
        if (editingMessage) {
            clearEditingMessage();
            setText("");
            if (textareaRef.current) textareaRef.current.style.height = "auto";
        } else if (replyingTo) {
            clearReplyingTo();
        }
    };

    const submitMessage = async () => {
        const cleanText = text.trim();

        if (editingMessage) {
            if (!cleanText) {
                toast.error("Message cannot be empty.");
                return;
            }
            const ok = await editMessage(editingMessage._id, cleanText);
            if (ok) {
                setText("");
                if (textareaRef.current) textareaRef.current.style.height = "auto";
            }
            return;
        }

        if ((!cleanText && pendingFiles.length === 0) || isSendingMessage) return;

        stopTypingNow();
        setShowEmojiPicker(false);

        const ok = await sendMessage({
            text: cleanText,
            attachments: pendingFiles.map((f) => ({
                dataUrl: f.dataUrl,
                name: f.name,
            })),
            replyTo: replyingTo?._id || undefined,
        });

        if (ok) {
            setText("");
            setPendingFiles([]);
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
        if (e.key === "Escape" && (editingMessage || replyingTo)) {
            e.preventDefault();
            handleCancelMode();
            return;
        }
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submitMessage();
        }
    };

    const otherName = activeConversation?.otherParticipant?.fullName || "Contact";
    const replySenderName =
        replyingTo?.senderId === authUser?._id ? "yourself" : otherName;
    const replyPreview =
        replyingTo?.text ||
        replyingTo?.attachments?.[0]?.name ||
        (replyingTo?.image ? "Photo" : "Message");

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

            {/* Reply or Edit Banner */}
            {(replyingTo || editingMessage) && (
                <div className="mb-2.5 flex items-center justify-between gap-3 bg-base-200/75 border-l-4 border-l-primary rounded-r-xl px-3 py-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        {editingMessage ? (
                            <Pencil className="size-4 text-primary shrink-0" />
                        ) : (
                            <Reply className="size-4 text-primary shrink-0" />
                        )}
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-primary">
                                {editingMessage
                                    ? "Editing message"
                                    : `Replying to ${replySenderName}`}
                            </p>
                            <p className="text-xs text-base-content/70 truncate">
                                {editingMessage ? editingMessage.text : replyPreview}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleCancelMode}
                        className="btn btn-ghost btn-xs btn-circle shrink-0"
                        aria-label={editingMessage ? "Cancel editing" : "Cancel reply"}
                    >
                        <X className="size-3.5" />
                    </button>
                </div>
            )}

            {/* Pending Attachments Preview */}
            {pendingFiles.length > 0 && (
                <div className="mb-2.5 flex items-center gap-2 overflow-x-auto pb-1">
                    {pendingFiles.map((file) => (
                        <div
                            key={file.id}
                            className="relative flex items-center gap-2.5 bg-base-200/75 border border-base-300 rounded-xl p-2 pr-7 shrink-0 max-w-[220px]"
                        >
                            {file.isImage ? (
                                <img
                                    src={file.dataUrl}
                                    alt={file.name}
                                    className="size-11 object-cover rounded-lg border border-base-300 shrink-0"
                                />
                            ) : (
                                <div className="size-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <FileText className="size-5" />
                                </div>
                            )}
                            <div className="min-w-0">
                                <p className="text-xs font-medium truncate">{file.name}</p>
                                <p className="text-[11px] text-base-content/55">
                                    {formatFileSize(file.size)}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => removePendingFile(file.id)}
                                className="absolute top-1 right-1 size-5 rounded-full bg-base-100 border border-base-300 flex items-center justify-center hover:bg-base-200"
                                aria-label={`Remove ${file.name}`}
                            >
                                <X className="size-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <form onSubmit={handleFormSubmit} className="flex items-end gap-2">
                <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx,.zip"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                />

                <div className="flex items-center gap-1 shrink-0 h-[42px]">
                    <button
                        type="button"
                        onClick={() => setShowEmojiPicker((prev) => !prev)}
                        className={`btn btn-ghost btn-sm btn-circle ${
                            showEmojiPicker
                                ? "text-primary bg-primary/10"
                                : "text-base-content/60"
                        }`}
                        aria-label="Toggle emoji picker"
                        title="Add emoji"
                    >
                        <Smile className="size-5" />
                    </button>

                    {!editingMessage && (
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className={`btn btn-ghost btn-sm btn-circle ${
                                pendingFiles.length > 0
                                    ? "text-primary bg-primary/10"
                                    : "text-base-content/60"
                            }`}
                            aria-label="Attach photo or document"
                            title="Attach photo or file"
                        >
                            <Paperclip className="size-5" />
                        </button>
                    )}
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
                        placeholder={
                            editingMessage ? "Edit your message..." : "Type a message..."
                        }
                        aria-label="Message input"
                        className="textarea textarea-bordered block w-full min-h-[42px] max-h-32 py-2.5 px-3.5 text-sm leading-snug resize-none rounded-2xl focus:outline-none focus:border-primary"
                    />
                </div>

                <button
                    type="submit"
                    disabled={
                        editingMessage
                            ? !text.trim()
                            : (!text.trim() && pendingFiles.length === 0) ||
                              isSendingMessage
                    }
                    className="btn btn-primary btn-circle btn-sm size-[42px] shrink-0"
                    aria-label={editingMessage ? "Save message edit" : "Send message"}
                    title={editingMessage ? "Save edit" : "Send message"}
                >
                    {isSendingMessage ? (
                        <Loader2 className="size-4 animate-spin" />
                    ) : editingMessage ? (
                        <Check className="size-4" />
                    ) : (
                        <Send className="size-4" />
                    )}
                </button>
            </form>
        </div>
    );
};

export default MessageInput;
