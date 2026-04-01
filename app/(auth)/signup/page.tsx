"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { Eye, EyeOff } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerUser, saveAuthSession } from "@/lib/auth";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { login } from "@/lib/store/features/auth/authSlice";
import { setSignupShowPassword } from "@/lib/store/features/ui/uiSlice";

export default function SignUpPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const showPassword = useAppSelector((state) => state.ui.signupShowPassword);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter an email address.");
      return;
    }

    if (password.trim().length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    const user = registerUser(name, email, password);
    saveAuthSession(user);
    dispatch(login(user));
    router.replace("/");
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[rgba(32,31,36,0.08)] bg-white p-8 shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
      <div className="mb-8 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-(--color-accent-green)">
          Get started
        </p>
        <h2 className="text-3xl font-bold text-gray-900">Sign Up</h2>
        <p className="text-sm leading-6 text-[#696868]">
          Create a local demo account and keep your progress in the browser.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">
            Name
          </label>
          <Input
            type="text"
            placeholder="e.g. John Doe"
            className="w-full"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">
            Email
          </label>
          <Input
            type="email"
            placeholder="e.g. johndoe@gmail.com"
            className="w-full"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="relative space-y-2">
          <label className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">
            Create Password
          </label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Create a secure password"
              className="w-full pr-10"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
              onClick={() => dispatch(setSignupShowPassword(!showPassword))}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <p className="mt-1 text-right text-xs text-gray-400">
            Passwords must be at least 8 characters
          </p>
        </div>

        {error ? (
          <p className="rounded-xl border border-[rgba(201,71,54,0.18)] bg-[rgba(201,71,54,0.08)] px-4 py-3 text-sm text-(--color-accent-red)">
            {error}
          </p>
        ) : null}

        <Button className="!mt-8 w-full" type="submit">
          Create Account
        </Button>
      </form>

      <div className="mt-6 text-center">
        <span className="text-sm text-gray-500">Already have an account? </span>
        <Link
          href="/login"
          className="border-b border-gray-900 pb-0.5 text-sm font-bold text-gray-900 transition-opacity hover:opacity-80"
        >
          Login
        </Link>
      </div>
    </div>
  );
}
