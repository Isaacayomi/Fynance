"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { Eye, EyeOff } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authenticateUser, saveAuthSession } from "@/lib/auth";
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const user = authenticateUser(email, password);

    if (!user) {
      setError("Invalid email or password.");
      return;
    }

    saveAuthSession(user);
    dispatch(login(user));
    router.replace("/");
  };

  return (
    <div className="space-y-8">
      <h2 className="text-[32px] font-bold text-(--color-primary-dark)">
        Login
      </h2>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500">
            Email
          </label>
          <Input
            type="email"
            placeholder="e.g. johndoe@gmail.com"
            className="h-12"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="relative space-y-1">
          <label className="text-xs font-bold text-gray-500">
            Password
          </label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              className="h-12 pr-11"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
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

        {error && (
          <p className="text-xs text-(--color-accent-red)" role="alert">
            {error}
          </p>
        )}

        <Button className="w-full" type="submit">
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
