"use client";
import React, { useCallback, useEffect, useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { CreditCard, Banknote, Shield, CheckCircle, AlertCircle, TestTube } from 'lucide-react';
import { motion } from 'framer-motion';

interface PlaidLinkTestProps {
  onSuccess: (publicToken: string, metadata: unknown) => void;
  onExit?: (error: unknown, metadata: unknown) => void;
  linkToken: string | null;
  loading?: boolean;
}

export function PlaidLinkTest({ onSuccess, onExit, linkToken, loading = false }: PlaidLinkTestProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'success' | 'error'>('idle');
  const [isReady, setIsReady] = useState(false);
  const [testMode, setTestMode] = useState(true);

  const onPlaidSuccess = useCallback((publicToken: string, metadata: unknown) => {
    setConnectionStatus('success');
    setIsConnected(true);
    onSuccess(publicToken, metadata);
  }, [onSuccess]);

  const onPlaidExit = useCallback((error: unknown, metadata: unknown) => {
    if (error) {
      setConnectionStatus('error');
      console.error('Plaid Link error:', error);
    } else {
      setConnectionStatus('idle');
    }
    onExit?.(error, metadata);
  }, [onExit]);

  useEffect(() => {
    if (linkToken && !isReady) {
      setIsReady(true);
    }
  }, [linkToken, isReady]);

  const config = {
    token: linkToken,
    onSuccess: onPlaidSuccess,
    onExit: onPlaidExit,
  };

  const { open, ready } = usePlaidLink(config);

  const handleConnect = () => {
    console.log('Connect button clicked', { ready, linkToken, isReady });
    if (ready && linkToken) {
      setConnectionStatus('connecting');
      open();
    } else {
      console.error('Plaid Link not ready:', { ready, linkToken, isReady });
      setConnectionStatus('error');
    }
  };

  const handleTestMode = () => {
    setTestMode(!testMode);
    if (!testMode) {
      setTimeout(() => {
        onSuccess('test_token_123', { institution: { name: 'Test Bank' } });
        setIsConnected(true);
        setConnectionStatus('success');
      }, 1000);
    }
  };

  if (isConnected) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <Card className="neon-glass border-green-500/30">
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-2">Bank Account Connected!</h3>
                <p className="text-white/70 text-sm">
                  Your bank account has been successfully connected and transactions are syncing.
                </p>
                {testMode && (
                  <p className="text-yellow-400 text-xs mt-2">🧪 Test Mode Active</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {}
      <Card className="neon-glass border-yellow-500/30">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TestTube className="w-5 h-5 text-yellow-400" />
              <div>
                <h4 className="text-white font-medium">Test Mode</h4>
                <p className="text-white/70 text-sm">Enable to test without real bank connection</p>
              </div>
            </div>
            <Button
              onClick={handleTestMode}
              className={testMode ? "" : "bg-secondary"}
            >
              {testMode ? 'Enabled' : 'Enable'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {}
      {connectionStatus === 'connecting' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <Card className="neon-glass border-blue-500/30">
            <CardContent className="p-4">
              <div className="flex items-center justify-center gap-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400"></div>
                <span className="text-white">Connecting to your bank...</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {connectionStatus === 'error' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <Card className="neon-glass border-red-500/30">
            <CardContent className="p-4">
              <div className="flex items-center justify-center gap-3">
                <AlertCircle className="w-6 h-6 text-red-400" />
                <span className="text-white">Connection failed. Please try again.</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {}
      <Card className="neon-glass p-6">
        <CardHeader className="!p-0 mb-6">
          <CardTitle className="text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-orange-400" />
            Connect Your Bank Account
          </CardTitle>
          <p className="text-white/70 text-sm">
            Securely connect your bank account to automatically sync transactions and get real-time financial insights.
          </p>
        </CardHeader>
        
        <CardContent className="!p-0">
          {}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="flex items-center gap-3 p-3 surface/50 rounded-lg">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Banknote className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Real-time Sync</p>
                <p className="text-white/60 text-xs">Automatic transaction updates</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 surface/50 rounded-lg">
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Bank-level Security</p>
                <p className="text-white/60 text-xs">256-bit encryption</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 surface/50 rounded-lg">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Instant Setup</p>
                <p className="text-white/60 text-xs">Connect in under 2 minutes</p>
              </div>
            </div>
          </div>

          {}
          <Button
            onClick={testMode ? handleTestMode : handleConnect}
            disabled={!ready || loading || !linkToken}
            className="w-full gradient-core-accent font-semibold py-3"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                <span>Preparing Connection...</span>
              </div>
            ) : testMode ? (
              <div className="flex items-center gap-2">
                <TestTube className="w-4 h-4" />
                <span>Test Bank Connection</span>
              </div>
            ) : !linkToken ? (
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span>Loading...</span>
              </div>
            ) : !ready ? (
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span>Initializing...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span>Connect Bank Account</span>
              </div>
            )}
          </Button>

          {}
          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <p className="text-blue-300 text-xs text-center">
              🔒 Your bank credentials are never stored. We use bank-level security through Plaid.
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
