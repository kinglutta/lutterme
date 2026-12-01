/** Phase: Production error handling for LUTTERME.
 *
 * React error boundary with fallback UI, plus a global error handler
 * for unhandled promise rejections. Never crashes the reader experience.
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  info: string | null;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: React.ComponentType<{ error: Error; info: string | null; resetError: () => void }>;
  onError?: (error: Error, info: string) => void;
}

const DEFAULT_FALLBACK: React.FC<{ error: Error; info: string | null; resetError: () => void }> = ({
  error,
  resetError,
}) => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
    <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center mb-6">
      <svg className="w-10 h-10 text-rose-600 dark:text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M60 12V9c0-1.7-.5-3.4-1.4-4.8L55.4 7.1c-1.9-1.8-2.9-2.9-2.9-2.9l-1.8-1.8c-2.6-2.6-6.5-2.6-9.1 0s-2.6 6.5 0 9.1l1.8 1.8c1 1 2.9 1 3.9 0l1.8-1.8c1.4-1.4 1.4-3.6 0-5l-1.8-1.8c-1.8-1.8-2.8-2.8-2.8-2.8v-1.8c0-1.7 1-3.1 2.8-4 2.2-1.1 4.8-.2 6.5 1.4 1.5 1.5 2.4 3.8 1.4 6.5m-15 21l-3-3m0 0l3-3m-3 3l3 3" />
      </svg>
    </div>
    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">We’re having trouble loading this page.</h2>
    <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
      {error.message || 'An unexpected error occurred while rendering LUTTERME.'}
    </p>
    <button
      onClick={resetError}
      className="bg-ghana-red text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
    >
      Try again
    </button>
  </div>
);

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null, info: null };
  // Ensure info is always defined after construction

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error, info: null };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ info: errorInfo.componentStack ?? null });
    this.props.onError?.(error, errorInfo.componentStack ?? '');
    console.error('LUTTERME ErrorBoundary caught:', error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null, info: null });
  };

  render() {
    if (this.state.hasError) {
      const Fallback = this.props.fallback || DEFAULT_FALLBACK;
      return (
        <Fallback
          error={this.state.error!}
          info={this.state.info}
          resetError={this.resetError}
        />
      );
    }
    return this.props.children;
  }
}

/** Hook for components to report errors to the boundary. */
export const useErrorHandler = (onError: (error: Error) => void) => {
  return (error: Error) => {
    console.error('LUTTERME component error:', error);
    onError(error);
  };
};

/** Global handler for uncaught errors and unhandled rejections. */
export const installGlobalErrorHandler = () => {
  const handleError = (message: string | Error, source?: string, lineno?: number, colno?: number, error?: Error) => {
    const err = error || (typeof message === 'string' ? new Error(message) : message);
    console.error('LUTTERME global error:', err, { source, lineno, colno });
  };

  window.addEventListener('error', event => {
    handleError(event.message, event.filename, event.lineno, event.colno, event.error);
  });

  window.addEventListener('unhandledrejection', event => {
    const reason = event.reason instanceof Error ? event.reason : new Error(String(event.reason));
    handleError(reason);
  });
};

export default ErrorBoundary;
