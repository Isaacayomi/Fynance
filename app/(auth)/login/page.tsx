"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type FormEvent } from "react";
import toast from "react-hot-toast";

import { Eye, EyeOff } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authenticateUser, demoCredentials, saveAuthSession } from "@/lib/auth";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { login } from "@/lib/store/features/auth/authSlice";
import {
  resetLoginForm,
  setLoginEmail,
  setLoginError,
  setLoginPassword,
  setLoginShowPassword,
} from "@/lib/store/features/ui/uiSlice";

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
      // Already signed in, so send the user straight to the dashboard.
      router.replace("/");
    }
  }, [dispatch, isAuthenticated, router]);

  const handleDemoFill = () => {
    // Preload the sample account to make testing the login flow faster.
    dispatch(setLoginEmail(demoCredentials.email));
    dispatch(setLoginPassword(demoCredentials.password));
    dispatch(setLoginError(""));
    toast("Demo details filled.");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(setLoginError(""));

    // Authenticate against local storage and the bundled demo account.
    const user = authenticateUser(form.email, form.password);

    if (!user) {
      dispatch(setLoginError("Invalid email or password."));
      toast.error("Invalid email or password.");
      return;
    }

    saveAuthSession(user);
    dispatch(login(user));
    toast.success("Logged in successfully.");
    router.replace("/");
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
            required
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
              onChange={(event) => dispatch(setLoginPassword(event.target.value))}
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

        {form.error ? (
          <p className="text-xs text-(--color-accent-red)" role="alert">
            {form.error}
          </p>
        ) : null}

        <Button className="h-12 w-full rounded-[20px]" type="submit">
          Login
        </Button>
      </form>

      <div className="rounded-3xl border border-[rgba(39,124,120,0.14)] bg-[rgba(39,124,120,0.06)] p-4">
        <div className="space-y-3">
          <div>
            <p className="text-sm font-semibold text-(--color-primary-dark)">
              Demo login
            </p>
            <p className="mt-1 text-sm text-[#696868]">
              Email: {demoCredentials.email}
            </p>
            <p className="text-sm text-[#696868]">
              Password: {demoCredentials.password}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-[18px] border-[rgba(39,124,120,0.18)] bg-white/70"
            onClick={handleDemoFill}
          >
            Fill demo details
          </Button>
        </div>
      </div>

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
