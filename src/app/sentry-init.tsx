"use client";

import { useEffect } from 'react';

export function SentryInit() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('../../sentry.client.config').catch(() => {
      });
    }
  }, []);

  return null;
}
