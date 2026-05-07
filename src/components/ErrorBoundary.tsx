"use client";
import React, { Component, ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    console.error('Error stack:', error.stack);
    console.error('Component stack:', errorInfo.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="neon-glass p-8 max-w-md w-full text-center">
            <div className="mb-6">
              <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Something went wrong</h2>
              <p className="text-white/70 mb-4">
                We encountered an unexpected error. Please try refreshing the page.
              </p>
              {this.state.error && (
                <details className="text-left bg-white/5 p-4 rounded-lg mb-4">
                  <summary className="text-white/70 cursor-pointer">► Error Details</summary>
                  <pre className="text-red-400 text-sm mt-2 overflow-auto max-h-48">
                    <div className="font-semibold mb-2">Error Message:</div>
                    {this.state.error.message}
                    {this.state.error.stack && (
                      <>
                        <div className="font-semibold mb-2 mt-4">Stack Trace:</div>
                        <div className="text-xs">{this.state.error.stack}</div>
                      </>
                    )}
                  </pre>
                </details>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                onClick={this.handleRetry}
                className="flex-1 gradient-core-accent font-semibold"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button
                onClick={() => window.location.reload()}
                variant="secondary"
                className="flex-1 bg-white/5 border-white/20 text-white hover:bg-white/10"
              >
                Refresh Page
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}