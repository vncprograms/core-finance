"use client";
import { SignIn, SignUp } from '@clerk/nextjs';
import { useState } from 'react';

export default function AuthSimplePage() {
  const [isSignUp, setIsSignUp] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gray-900/50 backdrop-blur-sm border border-white/20 rounded-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-xl text-white/70 mb-6">
              {isSignUp ? 'Start managing your finances today' : 'Sign in to your account'}
            </p>
            <div className="flex justify-center gap-4 mb-8">
              <button
                onClick={() => setIsSignUp(false)}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  !isSignUp
                    ? 'bg-blue-500 text-white'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsSignUp(true)}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  isSignUp
                    ? 'bg-blue-500 text-white'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          <div className="flex justify-center">
            {isSignUp ? (
              <SignUp 
                redirectUrl="/dashboard"
                signInUrl="/auth-simple"
              />
            ) : (
              <SignIn 
                redirectUrl="/dashboard"
                signUpUrl="/auth-simple"
              />
            )}
          </div>

          <div className="mt-6 text-center">
            <p className="text-white/70 text-sm">
              © 2025 Smart Personal Finance
            </p>
            <p className="text-white/50 text-xs mt-1">
              vince@usecorefinance.com Personal Finance Companion
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
