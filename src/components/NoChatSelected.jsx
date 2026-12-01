import { MessageCircleHeart, ShieldCheck, Sparkles } from "lucide-react";

const NoChatSelected = () => {
    return (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center p-10 bg-base-200/30">
            <div className="max-w-md w-full text-center space-y-6">
                <div className="mx-auto size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                    <MessageCircleHeart className="size-7" />
                </div>

                <div className="space-y-2">
                    <h2 className="text-xl font-bold tracking-tight">Welcome to LinkChat</h2>
                    <p className="text-sm text-base-content/65 leading-relaxed">
                        Choose a conversation from the left or search for someone new to start chatting.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-left text-xs text-base-content/70">
                    <div className="p-3.5 rounded-xl bg-base-100 border border-base-300/80 space-y-1.5">
                        <Sparkles className="size-4 text-primary" />
                        <p className="font-semibold text-base-content">Fast &amp; responsive</p>
                        <p className="text-base-content/60 leading-relaxed">
                            See when friends are typing and when your messages are read.
                        </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-base-100 border border-base-300/80 space-y-1.5">
                        <ShieldCheck className="size-4 text-primary" />
                        <p className="font-semibold text-base-content">Private by design</p>
                        <p className="text-base-content/60 leading-relaxed">
                            Your conversations and photos stay private between you and your contacts.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NoChatSelected;
