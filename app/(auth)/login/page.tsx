"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";

import { Eye, EyeOff } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginUser } from "@/lib/auth";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { login } from "@/lib/store/features/auth/authSlice";
import {
  resetLoginForm,
  setLoginEmail,
  setLoginError,
  setLoginPassword,
  setLoginShowPassword,
} from "@/lib/store/features/ui/uiSlice";

type LoginFieldErrors = {
  email?: string;
  password?: string;
  form?: string;
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const showPassword = useAppSelector((state) => state.ui.loginShowPassword);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const form = useAppSelector((state) => state.ui.loginForm);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    dispatch(resetLoginForm());
    dispatch(setLoginShowPassword(false));
    setFieldErrors({});

    if (isAuthenticated) {
      router.replace("/");
    }
  }, [dispatch, isAuthenticated, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: LoginFieldErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!form.password.trim()) {
      nextErrors.password = "Password is required.";
    }

    if (nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await loginUser(form.email, form.password);
      dispatch(login(user));
      setFieldErrors({});
      toast.success("Logged in successfully.");
      router.replace("/");
    } catch (error) {
      const code = (error as { code?: string })?.code;

      if (code === "auth/invalid-email") {
        setFieldErrors({
          email: "Enter a valid email address.",
        });
        return;
      }

      if (
        code === "auth/invalid-credential" ||
        code === "auth/user-not-found" ||
        code === "auth/wrong-password"
      ) {
        const friendlyMessage =
          "We couldn’t find an account with those details. Please check your email and password, or create an account.";
        setFieldErrors({
          password: friendlyMessage,
        });
        toast.error(friendlyMessage);
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : "Unable to log in with those credentials.";
      setFieldErrors({ form: message });
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h2 className="text-[32px] font-bold text-(--color-primary-dark)">
          Login
        </h2>
        <p className="text-sm leading-6 text-[#696868]">
          Sign in to your account to continue.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500">Email</label>
          <Input
            type="email"
            placeholder="e.g. johndoe@gmail.com"
            className={`h-12 rounded-[20px] bg-[#FCFAF8] ${
              fieldErrors.email
                ? "border-(--color-accent-red)"
                : "border-[#E7E0D8]"
            }`}
            autoComplete="email"
            value={form.email}
            onChange={(event) => {
              dispatch(setLoginEmail(event.target.value));
              setFieldErrors((current) => ({
                ...current,
                email: undefined,
                form: undefined,
              }));
            }}
            aria-invalid={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email ? (
            <p className="text-xs text-(--color-accent-red)" role="alert">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="relative space-y-1">
          <label className="text-xs font-bold text-gray-500">Password</label>
          <div className="relative">
            <Input
              placeholder="Enter Password"
              type={showPassword ? "text" : "password"}
              className={`h-12 rounded-[20px] bg-[#FCFAF8] pr-11 ${
                fieldErrors.password
                  ? "border-(--color-accent-red)"
                  : "border-[#E7E0D8]"
              }`}
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => {
                dispatch(setLoginPassword(event.target.value));
                setFieldErrors((current) => ({
                  ...current,
                  password: undefined,
                  form: undefined,
                }));
              }}
              aria-invalid={Boolean(fieldErrors.password)}
            />
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              onClick={() => dispatch(setLoginShowPassword(!showPassword))}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {fieldErrors.password ? (
            <p className="text-xs text-(--color-accent-red)" role="alert">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        {fieldErrors.form ? (
          <p className="text-xs text-(--color-accent-red)" role="alert">
            {fieldErrors.form}
          </p>
        ) : null}

        <Button
          className="h-12 w-full rounded-[20px]"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Signing in
            </span>
          ) : (
            "Login"
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500">
        Need an account?{" "}
        <Link
          href="/signup"
          className="font-bold text-(--color-primary-dark) underline transition-colors hover:text-black"
        >
          Create Account
        </Link>
      </p>
    </div>
  );
}
