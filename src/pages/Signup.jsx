import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Eye, EyeOff, Loader2, Lock, Mail, MessageCircleHeart, Sparkles, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { AuthImagePattern } from "../components";
import toast from "react-hot-toast";

const Signup = () => {
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        password: "",
    });

    const { signup, demoLogin, isSigningUp, isDemoLoggingIn } = useAuthStore();

    const handleDemoLogin = async () => {
        const ok = await demoLogin();
        if (ok) {
            navigate("/", { replace: true });
        }
    };

    const validateForm = () => {
        if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
            toast.error("Full name must be at least 2 characters.");
            return false;
        }
        if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            toast.error("Please enter a valid email address.");
            return false;
        }
        if (!formData.password || formData.password.length < 6) {
            toast.error("Password must be at least 6 characters.");
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        const ok = await signup({
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
            password: formData.password,
        });

        if (ok) {
            navigate("/", { replace: true });
        }
    };

    return (
        <div className="min-h-[calc(100vh-3.5rem)] grid lg:grid-cols-2">
            {/* Left Side */}
            <div className="flex flex-col justify-center items-center p-6 sm:p-10 lg:p-12">
                <div className="w-full max-w-md space-y-6">
                    <div className="text-center space-y-2">
                        <div className="mx-auto size-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <MessageCircleHeart className="size-6 text-primary" />
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight pt-1">
                            Create your account
                        </h1>
                        <p className="text-sm text-base-content/60">
                            Get started with LinkChat in seconds
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="form-control">
                            <label htmlFor="signup-name" className="label px-0 pt-0 pb-1.5">
                                <span className="label-text font-medium">Full Name</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <User className="size-4 text-base-content/40" />
                                </div>
                                <input
                                    id="signup-name"
                                    type="text"
                                    autoComplete="name"
                                    required
                                    className="input input-bordered w-full pl-10 text-sm"
                                    placeholder="Alex Rivera"
                                    value={formData.fullName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, fullName: e.target.value })
                                    }
                                />
                            </div>
                        </div>

                        <div className="form-control">
                            <label htmlFor="signup-email" className="label px-0 pt-0 pb-1.5">
                                <span className="label-text font-medium">Email</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Mail className="size-4 text-base-content/40" />
                                </div>
                                <input
                                    id="signup-email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    className="input input-bordered w-full pl-10 text-sm"
                                    placeholder="you@example.com"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                />
                            </div>
                        </div>

                        <div className="form-control">
                            <label htmlFor="signup-password" className="label px-0 pt-0 pb-1.5">
                                <span className="label-text font-medium">Password</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Lock className="size-4 text-base-content/40" />
                                </div>
                                <input
                                    id="signup-password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="new-password"
                                    required
                                    minLength={6}
                                    className="input input-bordered w-full pl-10 pr-10 text-sm"
                                    placeholder="Minimum 6 characters"
                                    value={formData.password}
                                    onChange={(e) =>
                                        setFormData({ ...formData, password: e.target.value })
                                    }
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-base-content/50 hover:text-base-content"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <EyeOff className="size-4" />
                                    ) : (
                                        <Eye className="size-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full mt-2"
                            disabled={isSigningUp || isDemoLoggingIn}
                        >
                            {isSigningUp ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                "Create Account"
                            )}
                        </button>
                    </form>

                    <div className="divider text-xs text-base-content/50 my-2">OR</div>

                    <button
                        type="button"
                        onClick={handleDemoLogin}
                        disabled={isSigningUp || isDemoLoggingIn}
                        className="btn btn-outline w-full gap-2"
                    >
                        {isDemoLoggingIn ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Signing into demo...
                            </>
                        ) : (
                            <>
                                <Sparkles className="size-4 text-primary" />
                                Try Demo Account
                            </>
                        )}
                    </button>

                    <div className="text-center text-sm pt-1">
                        <p className="text-base-content/60">
                            Already have an account?{" "}
                            <Link to="/login" className="link link-primary font-medium">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <AuthImagePattern
                title="Connect effortlessly"
                subtitle="Create a free account to message friends, share photos, and stay connected anywhere."
            />
        </div>
    );
};

export default Signup;
