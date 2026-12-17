import { AlertCircle, ArrowLeft, Eye, EyeOff, Info, MapPin, Shield, User } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { isFirebaseConfigured } from '../config';
import { useAuth } from '../context/AuthContext';
import { loginWithDemoAccount, loginWithUsername } from '../services/auth';

export function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const firebaseReady = isFirebaseConfigured();

  const handleDemoLogin = (role: 'student' | 'staff') => {
    const profile = loginWithDemoAccount(role);
    setUser(profile);
    navigate('/home', { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both your username and password.');
      return;
    }

    try {
      setLoading(true);
      const profile = await loginWithUsername(username, password);
      setUser(profile);
      navigate('/home', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAF5EA] flex flex-col justify-center px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B5B4B] hover:text-[#4A3426] mb-6 no-underline"
        >
          <ArrowLeft size={16} />
          Back to Landing
        </Link>

        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#8B5E3C] text-[#FAF5EA] inline-flex items-center justify-center mb-3 shadow-sm">
            <MapPin size={26} />
          </div>
          <h1 className="m-0 text-3xl font-extrabold text-[#4A3426]">
            Welcome back
          </h1>
          <p className="m-0 mt-1.5 text-sm text-[#6B5B4B]">
            Log in to explore HAWALEINA around your campus.
          </p>
        </div>

        {!firebaseReady ? (
          <Card tone="sand" className="mb-5 p-4">
            <div className="flex items-start gap-2.5 text-xs text-[#4A3426] leading-relaxed mb-3">
              <Info size={17} className="flex-shrink-0 mt-0.5 text-[#8B5E3C]" />
              <span>
                <strong>Local Demo Mode active</strong> (no <code>.env</code>{' '}
                Firebase credentials found). Sign in, register, or jump in
                immediately:
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                size="sm"
                onClick={() => handleDemoLogin('student')}
                className="w-full"
              >
                <User size={14} />
                Demo Student
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDemoLogin('staff')}
                className="w-full"
              >
                <Shield size={14} />
                Demo Staff
              </Button>
            </div>
          </Card>
        ) : null}

        <Card>
          <form onSubmit={handleSubmit}>
            <Input
              id="login-username"
              type="text"
              label="Username"
              placeholder="e.g. ahmed_2026"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError('');
              }}
              autoComplete="username"
              autoCapitalize="none"
            />

            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              autoComplete="current-password"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#6B5B4B] hover:bg-[#FAF5EA] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              }
            />

            {error ? (
              <div className="flex items-center gap-2 rounded-xl bg-[#FCECEC] text-[#B83B3B] px-3.5 py-2.5 text-sm font-semibold mb-4">
                <AlertCircle size={17} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <Button type="submit" disabled={loading} fullWidth size="lg">
              {loading ? 'Logging in...' : 'Log In'}
            </Button>
          </form>
        </Card>

        <p className="mt-5 text-center text-sm text-[#6B5B4B]">
          New to HAWALEINA?{' '}
          <Link
            to="/register"
            className="text-[#8B5E3C] font-bold underline hover:text-[#4A3426]"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
