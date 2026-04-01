"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { Eye, EyeOff } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authenticateUser, demoCredentials, saveAuthSession } from "@/lib/auth";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { login } from "@/lib/store/features/auth/authSlice";
import { setLoginShowPassword } from "@/lib/store/features/ui/uiSlice";

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const showPassword = useAppSelector((state) => state.ui.loginShowPassword);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  const handleDemoFill = () => {
    setEmail(demoCredentials.email);
    setPassword(demoCredentials.password);
    setError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const user = authenticateUser(email, password);

    if (!user) {
      setError("We couldn't find a matching account. Try the demo credentials below.");
      return;
    }

    saveAuthSession(user);
    dispatch(login(user));
    router.replace("/");
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[rgba(32,31,36,0.08)] bg-white p-8 shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
      <div className="mb-8 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-(--color-accent-green)">
          Welcome back
        </p>
        <h2 className="text-3xl font-bold text-gray-900">Login</h2>
        <p className="text-sm leading-6 text-[#696868]">
          Sign in to your account or try the demo session for a quick tour.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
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
            Password
          </label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="w-full pr-10"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
              onClick={() => dispatch(setLoginShowPassword(!showPassword))}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {error ? (
          <p className="rounded-xl border border-[rgba(201,71,54,0.18)] bg-[rgba(201,71,54,0.08)] px-4 py-3 text-sm text-(--color-accent-red)">
            {error}
          </p>
        ) : null}

        <Button className="!mt-8 w-full" type="submit">
          Login
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-[rgba(39,124,120,0.14)] bg-[rgba(39,124,120,0.06)] p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-gray-900">
              Demo sign in
            </p>
            <p className="text-sm text-[#696868]">
              Email: {demoCredentials.email}
            </p>
            <p className="text-sm text-[#696868]">
              Password: {demoCredentials.password}
            </p>
          </div>
          <Button type="button" variant="outline" onClick={handleDemoFill}>
            Use demo
          </Button>
        </div>
      </div>

      <div className="mt-6 text-center">
        <span className="text-sm text-gray-500">
          Need to create an account?{" "}
        </span>
        <Link
          href="/signup"
          className="border-b border-gray-900 pb-0.5 text-sm font-bold text-gray-900 transition-opacity hover:opacity-80"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
}
