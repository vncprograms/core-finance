"use client";
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs';
import Link from 'next/link';

export function ClerkHeader() {
  return (
    <header className="flex justify-between items-center p-4 h-16 bg-black/50 backdrop-blur-sm border-b border-white/10">
      <div className="flex items-center gap-4">
        <Link href="/" className="text-2xl font-bold text-white">
          CORE
        </Link>
        <span className="text-white/70 text-sm">AI Finance</span>
      </div>
      
      <div className="flex items-center gap-4">
        <SignedOut>
          <SignInButton mode="modal">
            <button className="px-4 py-2 text-white/70 hover:text-white transition-colors">
              Sign In
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-6 py-2 rounded-lg font-medium transition-all">
              Sign Up
            </button>
          </SignUpButton>
        </SignedOut>
        
        <SignedIn>
          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard" 
              className="px-4 py-2 text-white/70 hover:text-white transition-colors"
            >
              Dashboard
            </Link>
            <Link 
              href="/budget" 
              className="px-4 py-2 text-white/70 hover:text-white transition-colors"
            >
              Budget
            </Link>
            <UserButton 
              appearance={{
                elements: {
                  avatarBox: 'w-8 h-8',
                  userButtonPopoverCard: 'bg-gray-900 border border-white/20',
                  userButtonPopoverActionButton: 'text-white hover:bg-white/10',
                }
              }}
            />
          </div>
        </SignedIn>
      </div>
    </header>
  );
}
