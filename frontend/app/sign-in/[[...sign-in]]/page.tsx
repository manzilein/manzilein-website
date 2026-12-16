"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/app/lib/redux/hooks";
import { clearError, loginUser } from "@/app/lib/redux/features/auth/authSlice";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { googleLogin } from "@/app/lib/redux/features/auth/authSlice";
import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";

// Validation schema matching the "Email Address / Phone Number" label
const signInSchema = z.object({
    identifier: z
        .string()
        .trim()
        .min(1, "Email or phone number is required")
        .refine((val) => {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
            return emailRegex.test(val) || phoneRegex.test(val);
        }, "Please enter a valid email address or phone number"),
    password: z
        .string()
        .min(1, "Password is required")
        .min(6, "Password must be at least 6 characters"),
    rememberMe: z.boolean(),
});

type SignInFormValues = z.infer<typeof signInSchema>;

export default function Page() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { loading, error: reduxError } = useAppSelector((state) => state.auth);
    const [formError, setFormError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignInFormValues>({
        resolver: zodResolver(signInSchema),
        defaultValues: {
            identifier: "",
            password: "",
            rememberMe: false,
        },
        mode: "onTouched",
    });

    const onSubmit = async (data: SignInFormValues) => {

        console.log(data);
        setFormError(null);
        dispatch(clearError());

        const resultAction = await dispatch(
            loginUser({
                email: data.identifier,
                password: data.password,
            })
        );

        if (loginUser.fulfilled.match(resultAction)) {
            router.push("/");
        } else if (loginUser.rejected.match(resultAction)) {
            setFormError(
                resultAction.payload || "Login failed. Please verify your credentials."
            );
        }
    };
    return (
        <div className="flex min-h-dvh w-full items-center justify-center bg-[#C9704A] p-4 sm:p-6 md:p-8">
            <Card
                className="w-full max-w-112.5 
          bg-white rounded-3xl md:rounded-[40px] 
          border-[#9F616A]/40 shadow-xl 
          flex flex-col p-6 sm:p-8 md:p-10"
            >
                <div className="flex flex-col gap-6">

                    {/* Header Section */}
                    <div className="text-center sm:text-left">
                        <div className="flex justify-center mb-4">
                            <span className="text-xs sm:text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                                Welcome Back, Traveler!
                            </span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-950 mb-1.5">Sign In</h1>
                        <p className="text-sm text-[#9F616A] font-medium">
                            Don&apos;t have an Account?{" "}
                            <Link
                                href="/sign-up"
                                className="font-bold uppercase hover:underline"
                            >
                                Sign Up.
                            </Link>
                        </p>
                    </div>

                    {/* Form Inputs */}
                    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>

                        {/* Email / Phone Field */}
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="identifier"
                                className="text-[#9F616A] font-bold text-xs sm:text-sm"
                            >
                                Email Address / Phone Number*
                            </label>
                            <input
                                id="identifier"
                                type="text"
                                placeholder="john.doe@gmail.com"
                                {...register("identifier")}
                                aria-invalid={errors.identifier ? "true" : "false"}
                                className={`w-full bg-gray-100 border rounded-lg p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${errors.identifier
                                    ? "border-red-500 focus:ring-red-400/50"
                                    : "border-gray-200 focus:ring-[#C9704A]/50"
                                    }`}
                            />
                            {errors.identifier && (
                                <span className="text-xs text-red-500 font-medium">
                                    {errors.identifier.message}
                                </span>
                            )}
                        </div>

                        {/* Password Field */}
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="password"
                                className="text-[#9F616A] font-bold text-xs sm:text-sm"
                            >
                                Password*
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    {...register("password")}
                                    aria-invalid={errors.password ? "true" : "false"}
                                    className={`w-full bg-gray-100 border rounded-lg p-3 pr-11 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${errors.password
                                        ? "border-red-500 focus:ring-red-400/50"
                                        : "border-gray-200 focus:ring-[#C9704A]/50"
                                        }`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    aria-pressed={showPassword}
                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:text-[#C9704A] transition"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.password && (
                                <span className="text-xs text-red-500 font-medium">
                                    {errors.password.message}
                                </span>
                            )}
                        </div>

                        {/* Remember Me / Forgot Password */}
                        <div className="flex flex-wrap justify-between items-center gap-2 text-xs sm:text-sm pt-1 text-[#9F616A]">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    {...register("rememberMe")}
                                    className="w-4 h-4 rounded border-gray-300 accent-[#C9704A] cursor-pointer"
                                />
                                <span>Remember Me</span>
                            </label>
                            <a href="#" className="font-medium hover:underline">
                                Forgot Password?
                            </a>
                        </div>

                        {/* Sign In Button */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-[#C9704A] text-white font-bold text-base sm:text-lg py-3 rounded-full mt-2 hover:bg-[#b05e3b] active:scale-[0.99] transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? "Signing In..." : "Sign In"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 text-[#9F616A]/70 text-xs sm:text-sm">
                        <hr className="flex-1 border-[#9F616A]/20" />
                        <span>Or</span>
                        <hr className="flex-1 border-[#9F616A]/20" />
                    </div>

                    {/* Social Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <GoogleLogin
                            onSuccess={async (res) => {
                                if (!res.credential) {
                                    toast.error("Google sign-in failed");
                                    return;
                                }

                                const result = await dispatch(googleLogin(res.credential));

                                if (googleLogin.fulfilled.match(result)) {
                                    router.push("/");
                                } else {
                                    toast.error(result.payload ?? "Google sign-in failed");
                                }
                            }}
                            onError={() => toast.error("Google sign-in failed")}
                        />
                        <button
                            type="button"
                            className="flex-1 bg-[#F2FAF2] border border-[#FFC1C1] text-gray-700 font-medium text-xs sm:text-sm py-2.5 px-3 rounded-xl hover:bg-gray-50 transition text-center whitespace-nowrap"
                        >
                            Sign In with Facebook
                        </button>
                    </div>

                </div>
            </Card>
        </div>
    );
}