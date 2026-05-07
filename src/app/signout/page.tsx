"use client";
import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function SignOutPage() {
  const { signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const handleSignOut = async () => {
      try {
        await signOut();
        router.push('/');
      } catch (error) {
        console.error('Error signing out:', error);
        router.push('/');
      }
    };

    handleSignOut();
  }, [signOut, router]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="neon-glass p-8 max-w-md w-full text-center" style={{
        background: `
          radial-gradient(120% 120% at 10% 10%, rgba(59,130,246,0.2), transparent 60%),
          radial-gradient(120% 120% at 90% 10%, rgba(96,165,250,0.15), transparent 60%),
          radial-gradient(120% 120% at 50% 90%, rgba(0,0,0,0.3), transparent 70%),
          linear-gradient(135deg, rgba(10,10,10,0.7) 0%, rgba(26,26,26,0.5) 50%, rgba(15,15,15,0.8) 100%)
        `,
        backdropFilter: 'blur(25px)',
        WebkitBackdropFilter: 'blur(25px)',
        border: '1px solid rgba(59, 130, 246, 0.4)',
        borderRadius: '20px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.2), inset 0 1px 0 rgba(255,255,255,0.15), 0 0 40px rgba(59,130,246,0.2)'
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Signing Out...</h1>
          <p className="text-white/70 mb-6">Please wait while we securely sign you out.</p>
          <div className="text-sm text-white/50">
            You will be redirected to the home page shortly.
          </div>
        </motion.div>
      </div>
    </div>
  );
}


