import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_DEMO_EMAIL = 'admin@lutterme.gh';
const ADMIN_DEMO_PASSWORD = 'ADMIN';

const SignIn: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const signedIn = await login(email, password, remember);
      if (signedIn.role === 'admin') navigate('/admin');
      else if (signedIn.role === 'writer') navigate('/writer');
      else navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 transition-colors">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ghana-red/10 mb-4">
                <Lock className="w-6 h-6 text-ghana-red" />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">Sign in to your account</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Or <Link to="/signup" className="font-medium text-ghana-red hover:text-red-500">create a new account</Link>
            </p>
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                Admin demo: <span className="font-semibold text-ghana-red">{ADMIN_DEMO_EMAIL}</span> /{' '}
                <span className="font-semibold text-ghana-red">{ADMIN_DEMO_PASSWORD}</span>. Other
                accounts accept any password. Nothing is stored.
            </p>
            <button
                type="button"
                onClick={() => {
                    setEmail(ADMIN_DEMO_EMAIL);
                    setPassword(ADMIN_DEMO_PASSWORD);
                }}
                className="mt-2 text-xs font-semibold text-ghana-red hover:underline"
            >
                Use admin login
            </button>
        </div>
        {error && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400 text-center">{error}</p>
        )}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <div className="relative">
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="email-address"
                name="email"
                type="email"
                required
                className="appearance-none relative block w-full px-3 py-3 pl-10 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-ghana-yellow focus:border-ghana-yellow focus:z-10 sm:text-sm transition-colors"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="relative">
              <label htmlFor="password" className="sr-only">Password</label>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="appearance-none relative block w-full px-3 py-3 pl-10 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-ghana-yellow focus:border-ghana-yellow focus:z-10 sm:text-sm transition-colors"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 text-ghana-red focus:ring-ghana-red border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <a href="mailto:support@lutterme.gh?subject=Password%20reset" className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400">
                Forgot your password?
              </a>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-ghana-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-colors disabled:opacity-70"
            >
              {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                  <>
                    Sign in
                    <span className="absolute right-0 inset-y-0 flex items-center pr-3">
                        <ArrowRight className="h-5 w-5 text-gray-500 group-hover:text-white transition-colors" />
                    </span>
                  </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignIn;