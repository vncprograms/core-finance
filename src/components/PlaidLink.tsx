'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { usePlaidLink, PlaidLinkOptions } from 'react-plaid-link';
import { Button } from '@/components/ui/Button';

interface PlaidLinkProps {
  token?: string;
  linkToken?: string | null;
  onSuccess: (publicToken: string, metadata?: unknown) => void | Promise<void>;
  onExit?: (err?: unknown, metadata?: unknown) => void;
  loading?: boolean;
  className?: string;
  buttonText?: string;
  autoOpen?: boolean;
  receivedRedirectUri?: string | null;
}

export function PlaidLink({
  token,
  linkToken,
  onSuccess,
  onExit,
  loading,
  className,
  buttonText = 'Connect Bank',
  autoOpen = false,
  receivedRedirectUri,
}: PlaidLinkProps) {
  const [isReady, setIsReady] = useState(false);
  const hasAutoOpenedRef = useRef(false);
  const isOpeningRef = useRef(false);
  const effectiveToken = token || linkToken || null;

  
  const runOpen = useCallback((openFn: () => void) => {
    const ae = document.activeElement;
    if (ae instanceof HTMLElement) ae.blur();
    requestAnimationFrame(() => {
      openFn();
    });
  }, []);

  const onSuccessRef = useRef(onSuccess);
  const onExitRef = useRef(onExit);
  useEffect(() => { onSuccessRef.current = onSuccess; }, [onSuccess]);
  useEffect(() => { onExitRef.current = onExit; }, [onExit]);

  const stableOnSuccess = useCallback((public_token: string, metadata: unknown) => {
    onSuccessRef.current(public_token, metadata);
  }, []);

  const stableOnExit = useCallback((err?: unknown, metadata?: unknown) => {
    if (err) {
      console.warn('[PlaidLink exit]', JSON.stringify(err), JSON.stringify(metadata));
    }
    onExitRef.current?.(err, metadata);
  }, []);

  const config: PlaidLinkOptions = useMemo(() => ({
    token: effectiveToken,
    onSuccess: stableOnSuccess,
    onExit: stableOnExit,
    onEvent: (eventName: string, metadata: unknown) => {
      if (process.env.NODE_ENV !== 'production') {
        console.log('[PlaidLink event]', eventName, metadata);
      }
    },
    ...(receivedRedirectUri ? { receivedRedirectUri } : {}),
  }), [effectiveToken, receivedRedirectUri]); // stable callbacks intentionally excluded

  const { open, ready } = usePlaidLink(config);

  useEffect(() => {
    setIsReady(ready);
  }, [ready]);

  useEffect(() => {
    if (!autoOpen) {
      hasAutoOpenedRef.current = false;
      return;
    }

    if (ready && open && !hasAutoOpenedRef.current) {
      hasAutoOpenedRef.current = true;
      isOpeningRef.current = true;
      const timer = window.setTimeout(() => {
        runOpen(() => {
          open();
        });
        isOpeningRef.current = false;
      }, 120);

      return () => {
        window.clearTimeout(timer);
        isOpeningRef.current = false;
      };
    }
  }, [autoOpen, ready, open, effectiveToken, runOpen]);

  const handleClick = () => {
    if (isReady && open && !isOpeningRef.current) {
      isOpeningRef.current = true;
      runOpen(() => {
        open();
      });
      window.setTimeout(() => {
        isOpeningRef.current = false;
      }, 200);
    }
  };

  return (
    <Button
      onClick={handleClick}
      disabled={!isReady || loading}
      className={className || 'bg-blue-600 hover:bg-blue-700'}
    >
      {loading ? 'Loading...' : buttonText}
    </Button>
  );
}
