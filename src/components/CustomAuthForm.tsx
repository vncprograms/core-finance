"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmailVerificationPrompt } from "@/components/EmailVerificationPrompt";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function CustomAuthForm() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showVerificationPrompt, setShowVerificationPrompt] = useState(false);

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isSignUp) {
        const response = await fetch('/api/auth/custom-signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            password,
            fullName,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || 'Signup failed');
        } else {
          setMessage("Check your email for the confirmation link!");
          setShowVerificationPrompt(true);
        }
      } else {
        const response = await fetch('/api/auth/signin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            password,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || 'Sign in failed');
        } else {
          router.push('/onboarding');
        }
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (showVerificationPrompt) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <EmailVerificationPrompt />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-screen bg-black text-white relative overflow-hidden flex flex-col">
      {}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-6">
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          {}
          <div className="relative max-w-2xl mx-auto">
            {}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800/50 via-gray-900/70 to-gray-800/50 rounded-3xl blur-3xl"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 via-purple-500/20 to-orange-500/30 rounded-3xl blur-2xl"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-purple-400/10 rounded-3xl"></div>
            
            {}
            <div className="relative bg-gradient-to-br from-gray-900/90 via-gray-800/95 to-gray-900/90 backdrop-blur-2xl border border-white/30 rounded-3xl p-16 shadow-2xl">
              {}
              <div className="flex flex-col items-center mb-12">
                <h1 className="text-6xl font-bold text-white mb-2" style={{ fontFamily: 'serif' }}>CORE</h1>
                <p className="text-white/70 text-xl font-medium">Financial Management</p>
                <div className="mt-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-full">
                  <span className="text-green-400 text-sm font-medium">🚀 No Rate Limits!</span>
                </div>
              </div>
              
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-white mb-4">
                  {isSignUp ? "Create Account" : "Welcome Back"}
                </h2>
                <p className="text-xl text-white/70">
                  {isSignUp ? "Start managing your finances today" : "Sign in to your account"}
                </p>
              </div>
            
              <form onSubmit={handleSubmit} className="space-y-8">
                {isSignUp && (
                  <div className="space-y-3">
                    <label className="text-lg font-semibold text-white/90">Full Name</label>
                    <Input
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300 text-lg"
                    />
                  </div>
                )}
                
                <div className="space-y-3">
                  <label className="text-lg font-semibold text-white/90">Email</label>
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300 text-lg"
                  />
                </div>
                
                <div className="space-y-3">
                  <label className="text-lg font-semibold text-white/90">Password</label>
                  <Input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300 text-lg"
                  />
                </div>
                
                {error && (
                  <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-4">
                    <div className="text-red-300 text-lg font-medium">{error}</div>
                  </div>
                )}
                
                {message && (
                  <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-4">
                    <div className="text-green-300 text-lg font-medium">{message}</div>
                  </div>
                )}
                
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-6 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-xl"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                      <span>Loading...</span>
                    </div>
                  ) : (
                    isSignUp ? "Create Account" : "Sign In"
                  )}
                </Button>
                
                {!isSignUp && (
                  <div className="text-center">
                    <Link 
                      href="/reset-password" 
                      className="text-lg text-white/70 hover:text-white transition-colors duration-300 font-medium"
                    >
                      Forgot your password?
                    </Link>
                  </div>
                )}
              </form>
              
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-lg text-white/80 hover:text-white transition-colors duration-300 font-medium"
                >
                  {isSignUp ? "Already have an account? " : "Don't have an account? "}
                  <span className="text-orange-400 font-bold">
                    {isSignUp ? "Sign In" : "Sign Up"}
                  </span>
                </button>
              </div>
              
              <div className="my-10">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/30"></div>
                  </div>
                  <div className="relative flex justify-center text-lg">
                    <span className="px-6 bg-gray-900/90 text-white/70 font-semibold">OR CONTINUE WITH</span>
                  </div>
                </div>
              </div>
              
              <Button 
                variant="secondary" 
                className="w-full bg-white/10 border-white/30 text-white hover:bg-white/20 transition-all duration-300 rounded-2xl py-6 text-xl font-semibold"
              >
                <svg className="w-6 h-6 mr-3" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
