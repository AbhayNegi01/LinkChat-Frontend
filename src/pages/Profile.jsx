import { useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Loader2, Mail, Save, User } from "lucide-react";
import toast from "react-hot-toast";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const Profile = () => {
    const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
    const [selectedImg, setSelectedImg] = useState(null);
    const [fullName, setFullName] = useState(authUser?.fullName || "");
    const [bio, setBio] = useState(authUser?.bio || "");

    useEffect(() => {
        if (authUser) {
            setFullName(authUser.fullName || "");
            setBio(authUser.bio || "");
        }
    }, [authUser]);

    const handleAvatarUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!ALLOWED_TYPES.includes(file.type)) {
            toast.error("Please choose a JPEG, PNG, WebP, or GIF image.");
            return;
        }
        if (file.size > MAX_AVATAR_BYTES) {
            toast.error("Avatar image must be 5MB or smaller.");
            return;
        }

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            const base64Image = reader.result;
            setSelectedImg(base64Image);
            const ok = await updateProfile({ profilePic: base64Image });
            if (!ok) {
                setSelectedImg(null);
            }
        };
    };

    const handleSaveDetails = async (e) => {
        e.preventDefault();
        if (fullName.trim().length < 2) {
            toast.error("Full name must be at least 2 characters.");
            return;
        }
        await updateProfile({
            fullName: fullName.trim(),
            bio: bio.trim(),
        });
    };

    const hasChanges =
        fullName.trim() !== (authUser?.fullName || "") ||
        bio.trim() !== (authUser?.bio || "");

    return (
        <div className="min-h-[calc(100vh-3.5rem)] bg-base-200/40 py-8 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="bg-base-100 border border-base-300 rounded-2xl p-6 sm:p-8 shadow-xs space-y-8">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Profile</h1>
                        <p className="text-sm text-base-content/60 mt-1">
                            Update your name, about info, and profile photo.
                        </p>
                    </div>

                    {/* Avatar Upload */}
                    <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-base-200">
                        <div className="relative">
                            <img
                                src={selectedImg || authUser?.profilePic || "/avatar.png"}
                                alt={authUser?.fullName || "Profile avatar"}
                                className="size-24 rounded-full object-cover border-2 border-base-300"
                            />
                            <label
                                htmlFor="avatar-upload"
                                className={`absolute bottom-0 right-0 size-8 rounded-full bg-primary text-primary-content hover:opacity-90 flex items-center justify-center cursor-pointer shadow-sm transition-opacity ${
                                    isUpdatingProfile ? "opacity-60 pointer-events-none" : ""
                                }`}
                                aria-label="Upload new profile photo"
                            >
                                <Camera className="size-4" />
                                <input
                                    type="file"
                                    id="avatar-upload"
                                    className="hidden"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    onChange={handleAvatarUpload}
                                    disabled={isUpdatingProfile}
                                />
                            </label>
                        </div>
                        <div className="text-center sm:text-left space-y-1">
                            <p className="font-semibold text-base">{authUser?.fullName}</p>
                            <p className="text-xs text-base-content/60">
                                {isUpdatingProfile
                                    ? "Uploading photo..."
                                    : "Click the camera icon to choose a photo (up to 5MB)"}
                            </p>
                        </div>
                    </div>

                    {/* Editable Fields */}
                    <form onSubmit={handleSaveDetails} className="space-y-4">
                        <div className="form-control">
                            <label htmlFor="profile-fullname" className="label px-0 pt-0 pb-1.5">
                                <span className="label-text font-medium flex items-center gap-2">
                                    <User className="size-4 text-base-content/60" />
                                    Full Name
                                </span>
                            </label>
                            <input
                                id="profile-fullname"
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                maxLength={80}
                                required
                                className="input input-bordered w-full text-sm"
                            />
                        </div>

                        <div className="form-control">
                            <label htmlFor="profile-bio" className="label px-0 pt-0 pb-1.5">
                                <span className="label-text font-medium">About</span>
                                <span className="label-text-alt text-base-content/50">
                                    {bio.length}/100
                                </span>
                            </label>
                            <textarea
                                id="profile-bio"
                                rows={1}
                                maxLength={100}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                placeholder="Add a short note about yourself..."
                                className="textarea textarea-bordered w-full text-sm resize-none"
                            />
                        </div>

                        <div className="form-control">
                            <label className="label px-0 pt-0 pb-1.5">
                                <span className="label-text font-medium flex items-center gap-2">
                                    <Mail className="size-4 text-base-content/60" />
                                    Email Address
                                </span>
                            </label>
                            <input
                                type="email"
                                value={authUser?.email || ""}
                                readOnly
                                disabled
                                className="input input-bordered w-full text-sm opacity-75"
                            />
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={!hasChanges || isUpdatingProfile}
                                className="btn btn-primary btn-sm gap-2"
                            >
                                {isUpdatingProfile ? (
                                    <Loader2 className="size-4 animate-spin" />
                                ) : (
                                    <Save className="size-4" />
                                )}
                                Save changes
                            </button>
                        </div>
                    </form>

                    {/* Account Information */}
                    <div className="bg-base-200/50 border border-base-300/70 rounded-xl p-4 space-y-2.5 text-sm">
                        <h2 className="font-semibold text-xs uppercase tracking-wider text-base-content/60">
                            Account Information
                        </h2>
                        <div className="flex items-center justify-between py-1 border-b border-base-300/60">
                            <span className="text-base-content/70">Member Since</span>
                            <span className="font-medium">
                                {authUser?.createdAt?.split("T")[0] || "—"}
                            </span>
                        </div>
                        <div className="flex items-center justify-between py-1">
                            <span className="text-base-content/70">Account Status</span>
                            <span className="badge badge-success badge-sm badge-outline">
                                Active
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
