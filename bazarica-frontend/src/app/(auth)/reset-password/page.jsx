'use client';
import { showErrorToast, showSuccessToast } from '@/Components/ui/toast';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function Page() {
  const params = useSearchParams();
  const token = params.get('token');
  const email = params.get('email');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState('idle');

  const hasValidToken = Boolean(token && email);

  const handleReset = async () => {
    if (!hasValidToken) {
      setStatus('error');
      showErrorToast(
        'Reset link is invalid or missing. Please request a new one.',
      );
      return;
    }

    if (password.length < 8) {
      setStatus('error');
      showErrorToast('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setStatus('error');
      showErrorToast('Passwords do not match.');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          token,
          newPassword: password,
        }),
      });

      if (!res.ok) throw new Error('Unable to reset password.');

      setStatus('success');
      showSuccessToast('Your password has been updated successfully.');
    } catch (error) {
      setStatus('error');
      showErrorToast(error.message || 'Reset failed. Please try again.');
    }
  };

  if (status === 'success') {
    return (
      <div className='min-h-screen bg-gray-50 text-gray-900 px-4 py-12 sm:px-6 lg:px-8'>
        <div className='mx-auto max-w-xl rounded-[2rem] border border-gray-200 bg-white shadow-2xl p-8 sm:p-10 text-center'>
          <div className='mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
            <svg
              className='h-8 w-8 text-green-600'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
              strokeWidth={2}
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='M5 13l4 4L19 7'
              />
            </svg>
          </div>
          <h1 className='text-2xl font-semibold sm:text-3xl'>
            Password reset successful
          </h1>
          <p className='mt-4 text-gray-600 leading-7'>
            Your password has been updated successfully. You can now sign in
            with your new password.
          </p>
          <Link
            href='/login'
            className='mt-8 inline-flex items-center justify-center rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary/90'
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 text-gray-900 px-4 py-12 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-3xl rounded-[2rem] border border-gray-200 bg-white p-8 shadow-[0_40px_120px_-40px_rgba(255,70,71,0.35)] sm:p-10'>
        <div className='mb-8 text-center'>
          <div className='mx-auto mb-4 inline-flex rounded-full bg-primary/15 px-4 py-2 text-sm font-semibold uppercase tracking-[0.24em] text-primary ring-1 ring-primary/25'>
            Secure reset
          </div>
          <h1 className='text-3xl font-semibold sm:text-4xl'>
            Reset your password
          </h1>
          <p className='mx-auto mt-3 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base'>
            Enter a strong new password and get back to shopping on Bazarica
            safely.
          </p>
        </div>

        <div className='grid gap-6 lg:grid-cols-[1.3fr_0.9fr]'>
          <div className='rounded-[1.75rem] bg-gray-50 p-6 ring-1 ring-gray-200 sm:p-8'>
            <div className='mb-6 overflow-hidden rounded-3xl bg-white p-5 text-sm text-gray-600 ring-1 ring-gray-300'>
              <p>
                <span className='font-semibold text-gray-900'>
                  Resetting for:
                </span>{' '}
                {email || 'Unknown email'}
              </p>
              <p className='mt-2 text-gray-500'>
                This link expires in 15 minutes. Request a new link if it's
                expired.
              </p>
            </div>

            <label className='mb-3 block text-sm font-medium text-gray-700'>
              New password
            </label>
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='Enter a new password'
              className='w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'
            />

            <label className='mt-5 mb-3 block text-sm font-medium text-gray-700'>
              Confirm password
            </label>
            <input
              type='password'
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder='Repeat your password'
              className='w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'
            />

            <div className='mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
              <p className='text-sm text-gray-500'>
                Use at least 8 characters with letters and numbers.
              </p>
              <button
                type='button'
                onClick={handleReset}
                disabled={status === 'loading'}
                className='inline-flex items-center justify-center rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70'
              >
                {status === 'loading' ? 'Updating...' : 'Update password'}
              </button>
            </div>
          </div>

          <div className='rounded-[1.75rem] bg-slate-900/95 p-6 ring-1 ring-white/5 sm:p-8'>
            <h2 className='mb-4 text-xl font-semibold text-slate-100'>
              Need help?
            </h2>
            <ul className='space-y-4 text-sm leading-7 text-slate-300'>
              <li>
                <span className='font-semibold text-[#FF4647]'>Why reset?</span>
                <p className='mt-1 text-slate-400'>
                  A strong new password keeps your Bazarica orders, wallet, and
                  profile safe.
                </p>
              </li>
              <li>
                <span className='font-semibold text-[#FF4647]'>
                  Still shopping?
                </span>
                <p className='mt-1 text-slate-400'>
                  After reset, sign in again to continue browsing deals and your
                  favorites.
                </p>
              </li>
              <li>
                <span className='font-semibold text-[#FF4647]'>
                  No email received?
                </span>
                <p className='mt-1 text-slate-400'>
                  Check spam or request a new reset link from the forgot
                  password page.
                </p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
