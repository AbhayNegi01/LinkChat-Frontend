import { Camera, HeartHandshake, MessageCircleHeart, ShieldCheck } from "lucide-react";

const AuthImagePattern = ({ title, subtitle }) => {
    return (
        <div className="hidden lg:flex items-center justify-center bg-base-200/70 border-l border-base-300 p-12">
            <div className="max-w-md w-full space-y-8 text-center">
                {/* Clean Brand Showcase */}
                <div className="mx-auto bg-base-100 border border-base-300 rounded-3xl p-8 shadow-xs space-y-6">
                    <div className="mx-auto size-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                        <MessageCircleHeart className="size-8" />
                    </div>

                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
                        <p className="text-sm text-base-content/65 leading-relaxed">
                            {subtitle}
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-2 border-t border-base-200">
                        <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-base-200/50">
                            <HeartHandshake className="size-5 text-primary" />
                            <span className="text-xs font-medium text-base-content/80">
                                Easy to use
                            </span>
                        </div>
                        <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-base-200/50">
                            <Camera className="size-5 text-primary" />
                            <span className="text-xs font-medium text-base-content/80">
                                Photo sharing
                            </span>
                        </div>
                        <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-base-200/50">
                            <ShieldCheck className="size-5 text-primary" />
                            <span className="text-xs font-medium text-base-content/80">
                                Private chats
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthImagePattern;
