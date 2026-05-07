"use client";
import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export function useSupabaseSessionCleanup() {
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
          try {
            await supabase.auth.signOut();
          } catch (error) {
            console.log('Session cleanup:', error);
          }
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);
}

export async function clearAuthData() {
  try {
    await supabase.auth.signOut();
    
    if (typeof window !== 'undefined') {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('sb-') || key.includes('supabase')) {
          localStorage.removeItem(key);
        }
      });
    }
    
    if (typeof window !== 'undefined') {
      const keys = Object.keys(sessionStorage);
      keys.forEach(key => {
        if (key.startsWith('sb-') || key.includes('supabase')) {
          sessionStorage.removeItem(key);
        }
      });
    }
    
    console.log('Auth data cleared successfully');
  } catch (error) {
    console.error('Error clearing auth data:', error);
  }
}





