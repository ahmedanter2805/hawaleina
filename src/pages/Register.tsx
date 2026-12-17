import { AlertCircle, ArrowLeft, Eye, EyeOff, UserPlus } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../services/auth';
import { isValidEmail, isValidPhone, isValidUsername } from '../utils/format';

export function Register() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      !fullName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !username.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError('All fields are required.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid phone number (7-15 digits).');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidUsername(username)) {
      setError(
        'Username must be 3-24 characters using letters, numbers, or underscores only.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const profile = await registerUser({
        fullName,
        username,
        phone,
        email,
        password,
      });
      setUser(profile);
      navigate('/home', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not create account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAF5EA] flex flex-col justify-center px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B5B4B] hover:text-[#4A3426] mb-6 no-underline"
        >
          <ArrowLeft size={16} />
          Back to Log In
        </Link>

        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#C0703A] text-white inline-flex items-center justify-center mb-3 shadow-sm">
            <UserPlus size={25} />
          </div>
          <h1 className="m-0 text-3xl font-extrabold text-[#4A3426]">
            Create Account
          </h1>
          <p className="m-0 mt-1.5 text-sm text-[#6B5B4B]">
            Join your university campus community on HAWALEINA.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit}>
            <Input
              id="reg-fullname"
              type="text"
              label="Full Name"
              placeholder="e.g. Sara Mohamed"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (error) setError('');
              }}
            />

            <Input
              id="reg-phone"
              type="tel"
              label="Phone Number"
              placeholder="e.g. 01012345678"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error) setError('');
              }}
              autoComplete="tel"
            />

            <Input
              id="reg-email"
              type="email"
              label="Email Address"
              placeholder="e.g. sara@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              autoComplete="email"
              autoCapitalize="none"
            />

            <Input
              id="reg-username"
              type="text"
              label="Username"
              placeholder="letters, numbers, underscore only"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError('');
              }}
              autoCapitalize="none"
            />

            <Input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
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

            <Input
              id="reg-confirm"
              type={showConfirm ? 'text' : 'password'}
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError('');
              }}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={
                    showConfirm
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#6B5B4B] hover:bg-[#FAF5EA] cursor-pointer"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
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
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>
        </Card>

        <p className="mt-5 text-center text-sm text-[#6B5B4B]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-[#8B5E3C] font-bold underline hover:text-[#4A3426]"
          >
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
