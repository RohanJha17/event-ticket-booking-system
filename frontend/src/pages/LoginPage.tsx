import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { TixoraLogo } from '../components/TixoraLogo';

export function LoginPage() {
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <div className="min-h-screen bg-[#0B0D0C] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#171A18] rounded-2xl shadow-2xl border border-[#2A2D2B] p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center">
            <TixoraLogo size="md" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#F7F5EF]">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-[#92938D]">
            Sign in to explore events and manage your tickets.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#92938D] mb-1">
              Email Address
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] placeholder-[#92938D]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8BD59]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#92938D] mb-1">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] placeholder-[#92938D]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8BD59]"
            />
          </div>

          {error && (
            <div className="text-sm text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-[#E8BD59] hover:bg-[#F5D477] text-[#0B0D0C] font-semibold text-sm transition disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#92938D]">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="text-[#E8BD59] font-semibold hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
