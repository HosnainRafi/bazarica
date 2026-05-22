'use client';
import { showErrorToast, showSuccessToast } from '@/Components/ui/toast';
import { useState } from 'react';

export default function Page() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');

  const handleSubmit = async () => {
    if (!email || !email.includes('@')) {
      setStatus('error');
      showErrorToast('Please enter a valid email address.');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) throw new Error('Unable to send reset email.');

      setStatus('success');
      showSuccessToast('Reset link sent. Check your inbox.');
    } catch (error) {
      setStatus('error');
      showErrorToast(error.message || 'Something went wrong. Try again.');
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
            Check your email
          </h1>
          <p className='mt-4 text-gray-600 leading-7'>
            We&apos;ve sent a password reset link to{' '}
            <span className='font-medium text-gray-900'>{email}</span>. Please
            check your inbox and spam folder.
          </p>
          <p className='mt-2 text-sm text-gray-500'>
            The link will expire in 15 minutes.
          </p>
          <button
            onClick={() => {
              setStatus('idle');
              setEmail('');
            }}
            className='mt-8 inline-flex items-center justify-center rounded-2xl border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50'
          >
            Send again with a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 text-gray-900 px-4 py-12 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-3xl rounded-[2rem] border border-gray-200 bg-white shadow-2xl p-8 sm:p-10'>
        <div className='mb-8 flex flex-col gap-4 text-center'>
          <div className='inline-flex items-center justify-center rounded-full bg-primary/15 px-4 py-2 text-sm font-semibold uppercase tracking-[0.24em] text-primary ring-1 ring-primary/25'>
            Bazarica support
          </div>
          <h1 className='text-3xl font-semibold sm:text-4xl'>
            Forgot your password?
          </h1>
          <p className='mx-auto max-w-2xl text-sm leading-7 text-gray-600 sm:text-base'>
            Enter the email connected to your Bazarica account and get a secure
            reset link instantly.
          </p>
        </div>

        <div className='grid gap-6 lg:grid-cols-[1.2fr_0.8fr]'>
          <div className='rounded-[1.75rem] bg-gray-50 p-6 ring-1 ring-gray-200 sm:p-8'>
            <label className='mb-3 block text-sm font-medium text-gray-700'>
              Email address
            </label>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='you@example.com'
              className='w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'
            />

            <button
              onClick={handleSubmit}
              disabled={status === 'loading'}
              className='mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70'
            >
              {status === 'loading' ? 'Sending...' : 'Send reset link'}
            </button>
          </div>

          <div className='rounded-[1.75rem] bg-gray-50 p-6 ring-1 ring-gray-200 sm:p-8'>
            <h2 className='mb-3 text-xl font-semibold text-gray-900'>
              Why reset here?
            </h2>
            <ul className='space-y-4 text-sm text-gray-600'>
              <li className='leading-7'>
                <span className='rounded-full bg-primary/15 px-2 py-1 text-primary'>
                  ✔
                </span>
                Secure one-time reset link
              </li>
              <li className='leading-7'>
                <span className='rounded-full bg-primary/15 px-2 py-1 text-primary'>
                  ✔
                </span>
                Works for your Bazarica account
              </li>
              <li className='leading-7'>
                <span className='rounded-full bg-primary/15 px-2 py-1 text-primary'>
                  ✔
                </span>
                Delivered instantly to your inbox
              </li>
              <li className='leading-7'>
                <span className='rounded-full bg-primary/15 px-2 py-1 text-primary'>
                  ✔
                </span>
                Expires after 15 minutes
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
