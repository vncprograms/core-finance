"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

const features = [
  "Connect 10,000+ banks securely via Plaid",
  "AI-powered spending insights & budgets",
  "Real-time budget tracking — green → red bars",
  "Email alerts before you overspend",
];

export function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showVerificationPrompt, setShowVerificationPrompt] = useState(false);

  const { signUp, signIn } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleEmailVerification = useCallback(
    async (token: string) => {
      setLoading(true);
      setError(null);
      try {
        const { error: err } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: "signup",
        });
        if (err) {
          setError(err.message);
        } else {
          setMessage("Email verified. Redirecting...");
          setTimeout(() => router.push("/"), 2000);
        }
      } catch {
        setError("Verification failed. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    const token = searchParams.get("token");
    const type = searchParams.get("type");
    const verified = searchParams.get("verified");
    const emailParam = searchParams.get("email");
    const reason = searchParams.get("reason");
    if (token && type === "signup") {
      handleEmailVerification(token);
    } else if (verified === "true" && emailParam) {
      setEmail(emailParam);
      setMessage("Email verified. You can sign in now.");
      setShowVerificationPrompt(false);
    } else if (reason === "session_expired") {
      setMessage("Your session expired. Please sign in again.");
    }
  }, [searchParams, handleEmailVerification]);

  const handleResendConfirmation = async () => {
    if (!email) return;
    setLoading(true);
    setError(null);
    try {
      const { error: err } = await supabase.auth.resend({ type: "signup", email });
      if (err) setError(err.message);
      else setMessage("Confirmation email sent. Check your inbox.");
    } catch {
      setError("Failed to resend.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (err) setError("Google sign-in failed. Try again.");
      else setMessage("Redirecting to Google...");
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      if (isSignUp) {
        const err = await signUp(email, password, fullName);
        if (err) {
          const msg =
            typeof err === "object" && "message" in err
              ? (err as { message: string }).message
              : "Sign up failed.";
          setError(msg === "Supabase not initialized" ? "Auth service unavailable." : msg);
        } else {
          localStorage.setItem("signup-email", email);
          setMessage("Check your email for the confirmation link.");
          setShowVerificationPrompt(true);
        }
      } else {
        const err = await signIn(email, password);
        if (err && typeof err === "object" && "message" in err) {
          const msg = (err as { message: string }).message;
          setError(msg === "Supabase not initialized" ? "Auth service unavailable." : msg);
        } else {
          const returnTo = searchParams.get("returnTo");
          router.push(returnTo || "/");
        }
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;1,400;1,600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .auth-root {
          min-height: 100vh; background: #07090f;
          font-family: 'Sora', sans-serif;
          display: flex; flex-direction: column;
          position: relative; overflow: hidden;
          color: #e2e8f0;
        }
        .bg-glow-1 {
          position: fixed; top: -220px; left: -220px;
          width: 750px; height: 750px; border-radius: 50%;
          background: radial-gradient(circle, rgba(67,56,202,0.14) 0%, transparent 65%);
          pointer-events: none;
        }
        .bg-glow-2 {
          position: fixed; bottom: -150px; right: -100px;
          width: 500px; height: 500px; border-radius: 50%;
          background: radial-gradient(circle, rgba(5,150,105,0.09) 0%, transparent 65%);
          pointer-events: none;
        }
        .bg-grid {
          position: fixed; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px);
          background-size: 52px 52px; pointer-events: none;
        }
        .auth-nav {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid rgba(255,255,255,0.045);
          position: relative; z-index: 20;
        }
        .nav-logo { display: flex; align-items: center; gap: 10px; }
        .nav-logo-mark {
          width: 32px; height: 32px; border-radius: 9px;
          background: linear-gradient(135deg, rgba(99,102,241,0.18), rgba(67,56,202,0.28));
          border: 1px solid rgba(99,102,241,0.3);
          display: flex; align-items: center; justify-content: center;
        }
        .nav-logo-text { font-size: 15px; font-weight: 600; color: #e2e8f0; letter-spacing: -0.02em; }
        .nav-back {
          display: flex; align-items: center; gap: 6px;
          background: none; border: none; color: #475569;
          font-family: 'Sora', sans-serif; font-size: 13px;
          cursor: pointer; padding: 7px 13px; border-radius: 8px;
          transition: color 0.15s, background 0.15s;
        }
        .nav-back:hover { color: #94a3b8; background: rgba(255,255,255,0.04); }

        .auth-body {
          flex: 1; display: flex; position: relative; z-index: 10;
          max-width: 72rem; margin: 0 auto; width: 100%;
          padding: 32px 24px 96px;
        }

        .auth-left {
          width: 46%; padding: 0 24px 0 0;
          display: flex; flex-direction: column; justify-content: center;
          border-right: 1px solid rgba(255,255,255,0.045);
          animation: fadeUp 0.55s cubic-bezier(0.16,1,0.3,1) both;
        }
        .badge {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.2);
          color: #34d399; font-size: 10.5px; font-weight: 600;
          padding: 5px 13px; border-radius: 100px; width: fit-content;
          letter-spacing: 0.07em; text-transform: uppercase; margin-bottom: 30px;
        }
        .badge-dot {
          width: 5px; height: 5px; border-radius: 50%; background: #34d399;
          box-shadow: 0 0 7px rgba(52,211,153,0.7); flex-shrink: 0;
        }
        .headline {
          font-family: 'Playfair Display', serif;
          font-size: 46px; font-weight: 600; line-height: 1.1;
          color: #f1f5f9; letter-spacing: -0.025em; margin-bottom: 18px;
        }
        .headline-em { font-style: italic; color: #818cf8; }
        .subtext {
          font-size: 13.5px; color: #64748b; line-height: 1.78;
          max-width: 340px; margin-bottom: 36px;
        }
        .feature-list { list-style: none; display: flex; flex-direction: column; gap: 14px; margin-bottom: 44px; }
        .feature-item { display: flex; align-items: center; gap: 13px; }
        .feature-pip {
          width: 5px; height: 5px; border-radius: 50%;
          background: #4f46e5; flex-shrink: 0;
          box-shadow: 0 0 10px rgba(79,70,229,0.6);
        }
        .feature-text { font-size: 13.5px; color: #94a3b8; line-height: 1.45; }
        .social-proof {
          display: flex; align-items: center; gap: 14px;
          background: rgba(255,255,255,0.025);
          border: 1px solid rgba(255,255,255,0.065);
          border-radius: 14px; padding: 14px 18px; width: fit-content;
        }
        .avatars { display: flex; }
        .ava {
          width: 30px; height: 30px; border-radius: 50%;
          border: 2px solid #07090f;
          display: flex; align-items: center; justify-content: center;
          font-size: 9.5px; font-weight: 700; color: #fff; letter-spacing: 0.02em;
        }
        .proof-count { font-size: 13px; color: #e2e8f0; font-weight: 600; }
        .proof-label { font-size: 13px; color: #475569; }

        .auth-right {
          flex: 1; display: flex; align-items: center; justify-content: center;
          padding: 0 0 0 24px;
          animation: fadeUp 0.55s cubic-bezier(0.16,1,0.3,1) 0.09s both;
        }
        .login-card { width: 100%; max-width: 390px; }
        .card-title {
          font-family: 'Playfair Display', serif;
          font-size: 30px; font-weight: 600; color: #f1f5f9;
          letter-spacing: -0.025em; margin-bottom: 7px;
        }
        .card-sub { font-size: 13.5px; color: #475569; margin-bottom: 28px; }

        .google-btn {
          display: flex; align-items: center; justify-content: center; gap: 10px;
          width: 100%; padding: 12px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.09); border-radius: 11px;
          color: #cbd5e1; font-family: 'Sora', sans-serif;
          font-size: 13.5px; font-weight: 500; cursor: pointer;
          transition: background 0.15s, border-color 0.15s; margin-bottom: 20px;
        }
        .google-btn:hover { background: rgba(255,255,255,0.07); border-color: rgba(255,255,255,0.14); }
        .google-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .or-row { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
        .or-line { flex: 1; height: 1px; background: rgba(255,255,255,0.065); }
        .or-text { font-size: 11.5px; color: #2d3748; white-space: nowrap; }

        .field { display: flex; flex-direction: column; gap: 7px; margin-bottom: 16px; }
        .label-row { display: flex; align-items: center; justify-content: space-between; }
        .field-label { font-size: 11.5px; font-weight: 600; color: #4b5563; letter-spacing: 0.06em; text-transform: uppercase; }
        .forgot { font-size: 12px; color: #6366f1; text-decoration: none; }
        .forgot:hover { color: #818cf8; }

        .input-wrap {
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 11px; padding: 0 14px; height: 44px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .input-wrap.focused {
          border-color: rgba(99,102,241,0.55);
          box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
        }
        .input-wrap input {
          flex: 1; background: none; border: none; outline: none;
          color: #e2e8f0; font-family: 'Sora', sans-serif; font-size: 13.5px;
        }
        .input-wrap input::placeholder { color: #2d3748; }
        .eye-btn { background: none; border: none; cursor: pointer; color: #334155; padding: 4px; display: flex; transition: color 0.15s; }
        .eye-btn:hover { color: #64748b; }

        .signin-btn {
          width: 100%; padding: 13px; margin-top: 4px; margin-bottom: 18px;
          background: linear-gradient(135deg, #4338ca, #6366f1);
          border: none; border-radius: 11px; color: #fff;
          font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600;
          letter-spacing: 0.015em; cursor: pointer;
          box-shadow: 0 4px 24px rgba(79,70,229,0.4), 0 1px 0 rgba(255,255,255,0.08) inset;
          transition: opacity 0.15s, transform 0.12s;
        }
        .signin-btn:hover:not(:disabled) { opacity: 0.91; transform: translateY(-1px); }
        .signin-btn:active { transform: translateY(0); opacity: 1; }
        .signin-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .auth-msg { font-size: 12.5px; padding: 10px 14px; border-radius: 10px; margin-bottom: 16px; }
        .auth-msg.error { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); color: #fca5a5; }
        .auth-msg.success { background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.25); color: #86efac; }
        .auth-msg.info { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); color: #94a3b8; }

        .signup-line { text-align: center; font-size: 13px; color: #334155; margin-bottom: 12px; }
        .signup-link { color: #6366f1; font-weight: 500; cursor: pointer; background: none; border: none; font-family: inherit; }
        .signup-link:hover { color: #818cf8; }
        .legal-line { text-align: center; font-size: 11.5px; color: #1e293b; line-height: 1.6; }
        .legal-link { color: #2d3748; text-decoration: underline; text-underline-offset: 2px; }
        .legal-link:hover { color: #64748b; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 820px) {
          .auth-body { flex-direction: column; padding: 32px 24px 96px; }
          .auth-left { width: 100%; border-right: none; border-bottom: 1px solid rgba(255,255,255,0.045); padding: 0 0 32px 0; }
          .auth-right { padding: 32px 0 0 0; }
          .auth-nav { padding: 16px 24px; }
          .headline { font-size: 36px; }
        }
      `}</style>

      <div className="auth-root">
        <div className="bg-glow-1" />
        <div className="bg-glow-2" />
        <div className="bg-grid" />

        <nav className="auth-nav">
          <Link href="/" className="nav-logo">
            <div className="nav-logo-mark">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1.5L12 4.25V9.75L7 12.5L2 9.75V4.25L7 1.5Z" stroke="#a5b4fc" strokeWidth="1.4"/>
                <circle cx="7" cy="7" r="1.8" fill="#a5b4fc"/>
              </svg>
            </div>
            <span className="nav-logo-text">Core Finance</span>
          </Link>
          <Link href="/" className="nav-back">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M9 3L5 7L9 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </Link>
        </nav>

        <div className="auth-body">
          <div className="auth-left">
            <div className="badge"><span className="badge-dot" />Free to get started</div>
            <h1 className="headline">
              Take control of<br/>
              <span className="headline-em">your finances</span>
            </h1>
            <p className="subtext">Join thousands of people using Core Finance to track spending, budget smarter, and build real wealth.</p>
            <ul className="feature-list">
              {features.map((f, i) => (
                <li key={i} className="feature-item">
                  <span className="feature-pip" />
                  <span className="feature-text">{f}</span>
                </li>
              ))}
            </ul>
            <div className="social-proof">
              <div className="avatars">
                {[["SC","#6366f1"],["MR","#10b981"],["EJ","#f59e0b"]].map(([init, bg], i) => (
                  <div key={i} className="ava" style={{ background: bg, marginLeft: i > 0 ? -10 : 0, zIndex: 3 - i }}>{init}</div>
                ))}
              </div>
              <div>
                <span className="proof-count">50,000+</span>
                <span className="proof-label"> users tracking their money</span>
              </div>
            </div>
          </div>

          <div className="auth-right">
            <div className="login-card">
              {showVerificationPrompt ? (
                <>
                  <h2 className="card-title">Check your email</h2>
                  <p className="card-sub">We sent a verification link to {email}</p>
                  <div className="auth-msg info" style={{ marginBottom: 16 }}>
                    Click the link in the email to verify your account. Check spam if you don&apos;t see it.
                  </div>
                  <button
                    type="button"
                    onClick={handleResendConfirmation}
                    disabled={loading}
                    className="signin-btn"
                  >
                    {loading ? "Sending…" : "Resend confirmation email"}
                  </button>
                  <Link href="/auth" className="signup-line" style={{ display: "block", textAlign: "center", marginTop: 12 }}>
                    ← Back to sign in
                  </Link>
                </>
              ) : (
                <form onSubmit={handleSubmit}>
                  <h2 className="card-title">
                    {isSignUp ? "Create your account" : "Welcome back"}
                  </h2>
                  <p className="card-sub">
                    {isSignUp ? "Start your free financial journey" : "Sign in to your Core Finance account"}
                  </p>

                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="google-btn"
                  >
                    <svg width="18" height="18" viewBox="0 0 18 18">
                      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
                      <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
                    </svg>
                    Continue with Google
                  </button>

                  <div className="or-row">
                    <div className="or-line" />
                    <span className="or-text">or with email</span>
                    <div className="or-line" />
                  </div>

                  {error && <div className="auth-msg error">{error}</div>}
                  {message && !error && <div className="auth-msg success">{message}</div>}

                  {isSignUp && (
                    <div className="field">
                      <label className="field-label">Full name</label>
                      <div className={`input-wrap ${focusedField === "fullName" ? "focused" : ""}`}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <circle cx="7" cy="4" r="2.5" stroke="#334155" strokeWidth="1.2"/>
                          <path d="M2 13c0-2.5 2-4 5-4s5 1.5 5 4" stroke="#334155" strokeWidth="1.2" strokeLinecap="round"/>
                        </svg>
                        <input
                          type="text"
                          placeholder="Jane Doe"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          onFocus={() => setFocusedField("fullName")}
                          onBlur={() => setFocusedField(null)}
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div className="field">
                    <label className="field-label">Email</label>
                    <div className={`input-wrap ${focusedField === "email" ? "focused" : ""}`}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <rect x="1.5" y="3" width="11" height="8" rx="1.5" stroke="#334155" strokeWidth="1.2"/>
                        <path d="M1.5 5.5l5.5 3.5 5.5-3.5" stroke="#334155" strokeWidth="1.2" strokeLinejoin="round"/>
                      </svg>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setFocusedField("email")}
                        onBlur={() => setFocusedField(null)}
                        required
                      />
                    </div>
                  </div>

                  <div className="field">
                    <div className="label-row">
                      <label className="field-label">Password</label>
                      {!isSignUp && (
                        <Link href="/reset-password" className="forgot">Forgot password?</Link>
                      )}
                    </div>
                    <div className={`input-wrap ${focusedField === "password" ? "focused" : ""}`}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <rect x="2.5" y="6" width="9" height="6.5" rx="1.2" stroke="#334155" strokeWidth="1.2"/>
                        <path d="M4.5 6V4.5a2.5 2.5 0 015 0V6" stroke="#334155" strokeWidth="1.2" strokeLinecap="round"/>
                      </svg>
                      <input
                        type={showPass ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => setFocusedField("password")}
                        onBlur={() => setFocusedField(null)}
                        required
                      />
                      <button
                        type="button"
                        className="eye-btn"
                        onClick={() => setShowPass(!showPass)}
                        tabIndex={-1}
                        aria-label={showPass ? "Hide password" : "Show password"}
                      >
                        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                          <path d="M1.5 7.5S3.5 3 7.5 3s6 4.5 6 4.5-2 4.5-6 4.5-6-4.5-6-4.5z" stroke="currentColor" strokeWidth="1.2"/>
                          <circle cx="7.5" cy="7.5" r="1.8" stroke="currentColor" strokeWidth="1.2"/>
                          {showPass && <path d="M3 3l9 9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>}
                        </svg>
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="signin-btn">
                    {loading ? "Please wait…" : isSignUp ? "Create free account" : "Sign in"}
                  </button>

                  <p className="signup-line">
                    {isSignUp ? "Already have an account? " : "Don't have an account? "}
                    <button
                      type="button"
                      className="signup-link"
                      onClick={() => {
                        setIsSignUp(!isSignUp);
                        setError(null);
                        setMessage(null);
                      }}
                    >
                      {isSignUp ? "Sign in" : "Sign up free"}
                    </button>
                  </p>
                </form>
              )}

              <p className="legal-line">
                By continuing, you agree to our{" "}
                <Link href="/terms" className="legal-link">Terms</Link> and{" "}
                <Link href="/privacy" className="legal-link">Privacy Policy</Link>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
