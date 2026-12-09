
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, LockKeyhole, Mail, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { login } from '../api/authService';

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login({ email, password });
      const role = response.data.user.role;

      if (role === 'OPERATOR') {
        navigate('/applications');
      } else if (role === 'OFFICER') {
        navigate('/review-queue');
      } else if (role === 'ADMIN') {
        navigate('/dashboard');
      } else {
        setError('Your account role is not recognised.');
      }
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'response' in err
      ) {
        const apiError = err as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        setError(
          apiError.response?.data?.message ||
          'Unable to log in. Please try again.'
        );
      } else {
        setError('Unable to connect to the server. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden grid md:grid-cols-2">

        {/* Left branding panel */}
        <div className="hidden md:flex flex-col justify-between bg-slate-900 text-white p-12">
          <div>
            <div className="flex items-center gap-3 mb-16">
              <div className="bg-blue-600 p-3 rounded-xl">
                <ShieldCheck size={28} />
              </div>
              <div>
                <h1 className="text-xl font-bold">
                  Regula
                </h1>
                <p className="text-xs text-slate-400">
                  LICENSING PORTAL
                </p>
              </div>
            </div>

            <h2 className="text-4xl font-bold leading-tight mb-6">
              Regulatory licensing,
              <span className="text-blue-400"> simplified.</span>
            </h2>

            <p className="text-slate-300 leading-relaxed">
              A centralised platform for managing licensing
              applications, regulatory reviews and compliance
              workflows securely and efficiently.
            </p>
          </div>

          <div className="border-t border-slate-700 pt-6">
            <p className="text-sm text-slate-400">
              Secure access for Operators, Officers and Administrators.
            </p>
          </div>
        </div>

        {/* Login form */}
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <div className="md:hidden flex items-center gap-3 mb-10">
            <div className="bg-blue-600 text-white p-3 rounded-xl">
              <ShieldCheck size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Regula
              </h1>
              <p className="text-xs text-slate-500">
                LICENSING PORTAL
              </p>
            </div>
          </div>

          <div className="mb-8">
            <p className="text-sm font-semibold text-blue-600 mb-2">
              WELCOME BACK
            </p>
            <h2 className="text-3xl font-bold text-slate-900 mb-3">
              Sign in to your account
            </h2>
            <p className="text-slate-500 text-sm">
              Enter your credentials to access the licensing portal.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-700"
                >
                  Password
                </label>
              </div>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full pl-11 pr-12 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-center gap-2 text-slate-400">
              <LockKeyhole size={14} />
              <p className="text-xs">
                Your account is protected with secure authentication.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
