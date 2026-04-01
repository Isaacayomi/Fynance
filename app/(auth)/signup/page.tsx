"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";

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
      // Authenticated users do not need to stay on the sign-up screen.
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    // Keep the validation lightweight but explicit for local demo accounts.
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      toast.error("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter an email address.");
      toast.error("Please enter an email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      toast.error("Password must be at least 8 characters.");
      return;
    }

    // Persist the new account in local storage and sign the user in immediately.
    const user = registerUser(name, email, password);
    saveAuthSession(user);
    dispatch(login(user));
    toast.success("Account created successfully.");
    router.replace("/");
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
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500">Email</label>
          <Input
            type="email"
            placeholder="e.g. johndoe@gmail.com"
            className="h-12 rounded-[20px] border-[#E7E0D8] bg-[#FCFAF8]"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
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
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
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

        {error ? (
          <p className="text-xs text-(--color-accent-red)" role="alert">
            {error}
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
