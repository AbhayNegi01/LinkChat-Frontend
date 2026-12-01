import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Link, useNavigate } from "react-router-dom";
import { AuthImagePattern } from "../components";
import { Eye, EyeOff, Loader2, Lock, Mail, MessageCircleHeart, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const navigate = useNavigate();
    const { login, demoLogin, isLoggingIn, isDemoLoggingIn } = useAuthStore();

    const handleDemoLogin = async () => {
        const ok = await demoLogin();
        if (ok) {
            navigate("/", { replace: true });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.email.trim()) {
            toast.error("Please enter your email address.");
            return;
        }
        if (!formData.password) {
            toast.error("Please enter your password.");
            return;
        }
        const ok = await login({
            email: formData.email.trim(),
            password: formData.password,
        });
        if (ok) {
            navigate("/", { replace: true });
        }
    };

    return (
        <div className="min-h-[calc(100vh-3.5rem)] grid lg:grid-cols-2">
            {/* Left Side - Form */}
            <div className="flex flex-col justify-center items-center p-6 sm:p-10 lg:p-12">
                <div className="w-full max-w-md space-y-6">
                    <div className="text-center space-y-2">
                        <div className="mx-auto size-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <MessageCircleHeart className="size-6 text-primary" />
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight pt-1">
                            Welcome back
                        </h1>
                        <p className="text-sm text-base-content/60">
                            Sign in to continue your conversations
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="form-control">
                            <label htmlFor="login-email" className="label px-0 pt-0 pb-1.5">
                                <span className="label-text font-medium">Email</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Mail className="size-4 text-base-content/40" />
                                </div>
                                <input
                                    id="login-email"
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
                            <label htmlFor="login-password" className="label px-0 pt-0 pb-1.5">
                                <span className="label-text font-medium">Password</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Lock className="size-4 text-base-content/40" />
                                </div>
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    required
                                    className="input input-bordered w-full pl-10 pr-10 text-sm"
                                    placeholder="Enter your password"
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
                            disabled={isLoggingIn || isDemoLoggingIn}
                        >
                            {isLoggingIn ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                "Sign in"
                            )}
                        </button>
                    </form>

                    <div className="divider text-xs text-base-content/50 my-2">OR</div>

                    <button
                        type="button"
                        onClick={handleDemoLogin}
                        disabled={isLoggingIn || isDemoLoggingIn}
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
                            Don&apos;t have an account?{" "}
                            <Link to="/signup" className="link link-primary font-medium">
                                Create account
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <AuthImagePattern
                title="Welcome to LinkChat"
                subtitle="Pick up right where you left off and stay close to the people who matter most."
            />
        </div>
    );
};

export default Login;
