const MessageSkeleton = () => {
    const skeletonMessages = Array(6).fill(null);

    return (
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4 bg-base-200/35">
            {skeletonMessages.map((_, idx) => (
                <div
                    key={idx}
                    className={`flex items-end gap-2 ${
                        idx % 2 === 0 ? "justify-start" : "justify-end"
                    }`}
                >
                    {idx % 2 === 0 && <div className="skeleton size-7 rounded-full shrink-0" />}
                    <div className="space-y-1.5">
                        <div
                            className={`skeleton h-14 rounded-2xl ${
                                idx % 3 === 0 ? "w-56" : "w-44"
                            }`}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default MessageSkeleton;
