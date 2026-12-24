"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";

import { Eye, EyeOff } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  resetSignupForm,
  setSignupEmail,
  setSignupName,
  setSignupPassword,
  setSignupShowPassword,
} from "@/lib/store/features/ui/uiSlice";

type SignupFieldErrors = {
  name?: string;
  email?: string;
  password?: string;
  form?: string;
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(value.trim());
}

function isValidName(value: string) {
  return /^(?=.*\p{L})[\p{L}\s.'-]+$/u.test(value.trim());
}

export default function SignUpPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const showPassword = useAppSelector((state) => state.ui.signupShowPassword);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const form = useAppSelector((state) => state.ui.signupForm);
  const [fieldErrors, setFieldErrors] = useState<SignupFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    dispatch(resetSignupForm());
    dispatch(setSignupShowPassword(false));

    if (isAuthenticated) {
      router.replace("/");
    }
  }, [dispatch, isAuthenticated, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: SignupFieldErrors = {};

    const normalizedName = form.name?.trim() ?? "";
    const normalizedEmail = form.email.trim();

    if (normalizedName.length < 2) {
      nextErrors.name = "Please enter your full name.";
    } else if (!isValidName(normalizedName)) {
      nextErrors.name =
        "Name can only include letters, spaces, apostrophes, hyphens, and periods.";
    }

    if (!normalizedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!isValidEmail(normalizedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (form.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      // Load Firebase Auth on submit so it stays out of the initial bundle.
      const { logoutUser, registerUser } = await import("@/lib/auth");
      await registerUser(normalizedName, normalizedEmail, form.password);
      await logoutUser();
      setFieldErrors({});
      toast.success("Account created successfully.");
      router.replace("/login");
    } catch (error) {
      const code = (error as { code?: string })?.code;

      if (code === "auth/invalid-email") {
        setFieldErrors({
          email: "Enter a valid email address.",
        });
        return;
      }

      if (code === "auth/email-already-in-use") {
        setFieldErrors({
          email: "That email is already in use.",
        });
        return;
      }

      if (code === "auth/weak-password") {
        setFieldErrors({
          password: "Choose a stronger password.",
        });
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : "Unable to create your account right now.";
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
          Sign Up
        </h2>
        <p className="text-sm leading-6 text-(--color-text-secondary)">
          Create your account to start using the app.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="space-y-1">
          <label className="text-xs font-bold text-(--color-text-muted)">Name</label>
          <Input
            type="text"
            placeholder="e.g. John Doe"
            className={`h-12 rounded-[20px] bg-(--color-surface-muted) ${
              fieldErrors.name
                ? "border-(--color-accent-red)"
                : "border-(--color-border)"
            }`}
            value={form.name ?? ""}
            onChange={(event) => {
              dispatch(setSignupName(event.target.value));
              setFieldErrors((current) => ({
                ...current,
                name: undefined,
                form: undefined,
              }));
            }}
            aria-invalid={Boolean(fieldErrors.name)}
          />
          {fieldErrors.name ? (
            <p className="text-xs text-(--color-accent-red)" role="alert">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-(--color-text-muted)">Email</label>
          <Input
            type="email"
            placeholder="e.g. johndoe@gmail.com"
            className={`h-12 rounded-[20px] bg-(--color-surface-muted) ${
              fieldErrors.email
                ? "border-(--color-accent-red)"
                : "border-(--color-border)"
            }`}
            value={form.email}
            onChange={(event) => {
              dispatch(setSignupEmail(event.target.value));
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
          <label className="text-xs font-bold text-(--color-text-muted)">
            Create Password
          </label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              className={`h-12 rounded-[20px] bg-(--color-surface-muted) pr-11 ${
                fieldErrors.password
                  ? "border-(--color-accent-red)"
                  : "border-(--color-border)"
              }`}
              value={form.password}
              onChange={(event) => {
                dispatch(setSignupPassword(event.target.value));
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
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-(--color-text-muted)"
              onClick={() => dispatch(setSignupShowPassword(!showPassword))}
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
          loading={isSubmitting}
          loadingLabel="Creating account"
        >
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-(--color-text-muted)">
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
