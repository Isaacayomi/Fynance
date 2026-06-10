"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type FormEvent } from "react";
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

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const showPassword = useAppSelector((state) => state.ui.loginShowPassword);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const form = useAppSelector((state) => state.ui.loginForm);

  useEffect(() => {
    dispatch(resetLoginForm());
    dispatch(setLoginShowPassword(false));

    if (isAuthenticated) {
      router.replace("/");
    }
  }, [dispatch, isAuthenticated, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(setLoginError(""));

    if (!form.email.trim()) {
      dispatch(setLoginError("Email is required."));
      toast.error("Email is required.");
      return;
    }

    if (!isValidEmail(form.email)) {
      dispatch(setLoginError("Enter a valid email address."));
      toast.error("Enter a valid email address.");
      return;
    }

    if (!form.password.trim()) {
      dispatch(setLoginError("Password is required."));
      toast.error("Password is required.");
      return;
    }

    try {
      const user = await loginUser(form.email, form.password);
      dispatch(login(user));
      toast.success("Logged in successfully.");
      router.replace("/");
    } catch (error) {
      const code = (error as { code?: string })?.code;

      if (code === "auth/invalid-email") {
        dispatch(setLoginError("Enter a valid email address."));
        toast.error("Enter a valid email address.");
        return;
      }

      if (
        code === "auth/invalid-credential" ||
        code === "auth/user-not-found" ||
        code === "auth/wrong-password"
      ) {
        const message =
          "We couldn’t find an account with those details. Please check your email and password, or create an account.";
        dispatch(setLoginError(message));
        toast.error(message);
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : "Unable to log in with those credentials.";
      dispatch(setLoginError(message));
      toast.error(message);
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

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500">Email</label>
          <Input
            type="email"
            placeholder="e.g. johndoe@gmail.com"
            className="h-12 rounded-[20px] border-[#E7E0D8] bg-[#FCFAF8]"
            autoComplete="email"
            value={form.email}
            onChange={(event) => dispatch(setLoginEmail(event.target.value))}
          />
        </div>

        <div className="relative space-y-1">
          <label className="text-xs font-bold text-gray-500">Password</label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              className="h-12 rounded-[20px] border-[#E7E0D8] bg-[#FCFAF8] pr-11"
              autoComplete="current-password"
              value={form.password}
              onChange={(event) =>
                dispatch(setLoginPassword(event.target.value))
              }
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
        </div>

        {form.error ? (
          <p className="text-xs text-(--color-accent-red)" role="alert">
            {form.error}
          </p>
        ) : null}

        <Button className="h-12 w-full rounded-[20px]" type="submit">
          Login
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
