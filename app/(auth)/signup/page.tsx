"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type FormEvent } from "react";
import toast from "react-hot-toast";

import { Eye, EyeOff } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerUser } from "@/lib/auth";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  resetSignupForm,
  setSignupEmail,
  setSignupError,
  setSignupName,
  setSignupPassword,
  setSignupShowPassword,
} from "@/lib/store/features/ui/uiSlice";

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function SignUpPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const showPassword = useAppSelector((state) => state.ui.signupShowPassword);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const form = useAppSelector((state) => state.ui.signupForm);

  useEffect(() => {
    dispatch(resetSignupForm());
    dispatch(setSignupShowPassword(false));

    if (isAuthenticated) {
      router.replace("/");
    }
  }, [dispatch, isAuthenticated, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(setSignupError(""));

    const normalizedName = form.name?.trim() ?? "";

    if (normalizedName.length < 2) {
      dispatch(setSignupError("Please enter your full name."));
      toast.error("Please enter your full name.");
      return;
    }

    if (!form.email.trim()) {
      dispatch(setSignupError("Email is required."));
      toast.error("Email is required.");
      return;
    }

    if (!isValidEmail(form.email)) {
      dispatch(setSignupError("Enter a valid email address."));
      toast.error("Enter a valid email address.");
      return;
    }

    if (form.password.length < 8) {
      dispatch(setSignupError("Password must be at least 8 characters."));
      toast.error("Password must be at least 8 characters.");
      return;
    }

    try {
      await registerUser(normalizedName, form.email, form.password);
      dispatch(setSignupError(""));
      toast.success("Account created successfully.");
      router.replace("/login");
    } catch (error) {
      const code = (error as { code?: string })?.code;

      if (code === "auth/invalid-email") {
        dispatch(setSignupError("Enter a valid email address."));
        toast.error("Enter a valid email address.");
        return;
      }

      if (code === "auth/email-already-in-use") {
        dispatch(setSignupError("That email is already in use."));
        toast.error("That email is already in use.");
        return;
      }

      if (code === "auth/weak-password") {
        dispatch(setSignupError("Choose a stronger password."));
        toast.error("Choose a stronger password.");
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : "Unable to create your account right now.";
      dispatch(setSignupError(message));
      toast.error(message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h2 className="text-[32px] font-bold text-(--color-primary-dark)">
          Sign Up
        </h2>
        <p className="text-sm leading-6 text-[#696868]">
          Create your account to start using the app.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500">Name</label>
          <Input
            type="text"
            placeholder="e.g. John Doe"
            className="h-12 rounded-[20px] border-[#E7E0D8] bg-[#FCFAF8]"
            value={form.name ?? ""}
            onChange={(event) => dispatch(setSignupName(event.target.value))}
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500">Email</label>
          <Input
            type="email"
            placeholder="e.g. johndoe@gmail.com"
            className="h-12 rounded-[20px] border-[#E7E0D8] bg-[#FCFAF8]"
            value={form.email}
            onChange={(event) => dispatch(setSignupEmail(event.target.value))}
          />
        </div>

        <div className="relative space-y-1">
          <label className="text-xs font-bold text-gray-500">
            Create Password
          </label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              className="h-12 rounded-[20px] border-[#E7E0D8] bg-[#FCFAF8] pr-11"
              value={form.password}
              onChange={(event) =>
                dispatch(setSignupPassword(event.target.value))
              }
            />
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              onClick={() => dispatch(setSignupShowPassword(!showPassword))}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p className="text-xs text-gray-500">
            Password must be at least 8 characters
          </p>
        </div>

        {form.error ? (
          <p className="text-xs text-(--color-accent-red)" role="alert">
            {form.error}
          </p>
        ) : null}

        <Button className="h-12 w-full rounded-[20px]" type="submit">
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-bold text-(--color-primary-dark) underline transition-colors hover:text-black"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
