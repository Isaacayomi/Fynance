"use client"
import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full max-w-md bg-white rounded-xl p-8 shadow-sm border border-gray-100">
      <h2 className="text-3xl font-bold mb-8 text-gray-900">Login</h2>
      
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-500">Email</label>
          <Input 
            type="email" 
            placeholder="e.g. johndoe@gmail.com"
            className="w-full"
          />
        </div>
        
        <div className="space-y-2 relative">
          <label className="text-xs font-bold text-gray-500">Password</label>
          <div className="relative">
            <Input 
              type={showPassword ? 'text' : 'password'} 
              placeholder="••••••••"
              className="w-full pr-10"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
        
        <Button className="w-full !mt-8" type="submit">
          Login
        </Button>
      </form>
      
      <div className="text-center mt-6">
        <span className="text-sm text-gray-500">Need to create an account? </span>
        <Link href="/signup" className="text-sm font-bold text-gray-900 border-b border-gray-900 pb-0.5 hover:opacity-80 transition-opacity">
          Sign Up
        </Link>
      </div>
    </div>
  );
}
