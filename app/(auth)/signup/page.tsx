"use client";

import Link from "next/link";

import { Eye, EyeOff } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { setSignupShowPassword } from "@/lib/store/features/ui/uiSlice";

export default function SignUpPage() {
  const dispatch = useAppDispatch();
  const showPassword = useAppSelector((state) => state.ui.signupShowPassword);

  return (
    <div className="w-full max-w-md rounded-xl border border-gray-100 bg-white p-8 shadow-sm">
      <h2 className="mb-8 text-3xl font-bold text-gray-900">Sign Up</h2>

      <form
        className="space-y-4"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-500">Name</label>
          <Input
            type="text"
            placeholder="e.g. John Doe"
            className="w-full"
            autoComplete="name"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-500">Email</label>
          <Input
            type="email"
            placeholder="e.g. johndoe@gmail.com"
            className="w-full"
            autoComplete="email"
          />
        </div>

        <div className="relative space-y-2">
          <label className="text-xs font-bold text-gray-500">
            Create Password
          </label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Create a secure password"
              className="w-full pr-10"
              autoComplete="new-password"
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
