const SidebarSkeleton = () => {
    const skeletonContacts = Array(7).fill(null);

    return (
        <aside className="w-full md:w-80 lg:w-96 h-full min-h-0 overflow-hidden border-r border-base-300 bg-base-100 flex flex-col shrink-0">
            <div className="h-16 px-4 border-b border-base-300 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                    <div className="skeleton size-9 rounded-xl" />
                    <div className="space-y-1.5">
                        <div className="skeleton h-4 w-20" />
                        <div className="skeleton h-2.5 w-12" />
                    </div>
                </div>
                <div className="flex gap-1.5">
                    <div className="skeleton size-8 rounded-full" />
                    <div className="skeleton size-8 rounded-full" />
                </div>
            </div>

            <div className="p-3 border-b border-base-200">
                <div className="skeleton h-9 w-full rounded-xl" />
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto py-2">
                {skeletonContacts.map((_, idx) => (
                    <div key={idx} className="w-full px-3.5 py-3 flex items-center gap-3">
                        <div className="skeleton size-11 rounded-full shrink-0" />
                        <div className="flex-1 space-y-2">
                            <div className="flex justify-between">
                                <div className="skeleton h-3.5 w-28" />
                                <div className="skeleton h-3 w-10" />
                            </div>
                            <div className="skeleton h-3 w-40" />
                        </div>
                    </div>
                ))}
            </div>
        </aside>
    );
};

export default SidebarSkeleton;
