import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { TixoraLogo } from '../components/TixoraLogo';

export function LoginPage() {
  const { setAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginUser({ email, password });
      setAuth(data.user, data.token);
      navigate(data.user.role === 'admin' ? '/admin' : '/events');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Invalid email or password.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D0C] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle ambient background glow */}
      <div
        className="pointer-events-none absolute w-[520px] h-[520px] rounded-full opacity-15 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, #E8BD59 0%, rgba(232,189,89,0) 70%)',
        }}
      />

      <div className="relative max-w-md w-full bg-[#131514] rounded-3xl shadow-2xl border border-[#E8BD59]/35 overflow-hidden">
        {/* Top-left subtle gold corner glow */}
        <div
          className="pointer-events-none absolute -top-16 -left-16 w-48 h-48 rounded-full opacity-25 blur-2xl"
          style={{
            background:
              'radial-gradient(circle, #E8BD59 0%, rgba(232,189,89,0) 70%)',
          }}
        />

        <div className="relative z-10 p-8 pb-6">
          <div className="text-center mb-7">
            <div className="flex justify-center">
              <TixoraLogo size="md" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-[#F7F5EF]">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-[#92938D]">
              Sign in to explore events and manage your tickets.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {notice && (
              <div className="text-xs text-[#E8BD59] bg-[#E8BD59]/10 border border-[#E8BD59]/30 rounded-xl px-3.5 py-2.5">
                {notice}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#92938D] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#92938D]">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C]/90 text-[#F7F5EF] placeholder-[#92938D]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8BD59]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#92938D] mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#92938D]">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </span>
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C]/90 text-[#F7F5EF] placeholder-[#92938D]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8BD59]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-3 flex items-center text-[#92938D] hover:text-[#E8BD59] transition"
                >
                  {showPassword ? (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl px-3.5 py-2.5">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#E8BD59] to-[#F5D477] hover:brightness-105 text-[#0B0D0C] font-bold text-sm transition shadow-lg disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#92938D]">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="text-[#E8BD59] font-semibold hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>

        {/* Bottom Concert Crowd Spotlight Accent */}
        <div className="relative h-24 overflow-hidden pointer-events-none select-none">
          <div
            className="absolute inset-x-0 top-0 h-12 z-10"
            style={{
              background:
                'linear-gradient(180deg, #131514 0%, rgba(19,21,20,0) 100%)',
            }}
          />
          <img
            src="/hero-illustration.jpg"
            alt=""
            className="w-full h-full object-cover object-bottom opacity-60 mix-blend-screen"
          />
        </div>
      </div>
    </div>
  );
}
