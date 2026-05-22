import crypto from 'crypto';
import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

function redirectWithStatus(status) {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  const redirectUrl = new URL('/login', baseUrl);
  redirectUrl.searchParams.set('verified', status);
  return NextResponse.redirect(redirectUrl);
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email')?.trim().toLowerCase();
    const token = searchParams.get('token');

    if (!email || !token) {
      return redirectWithStatus('invalid');
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const client = await clientPromise;
    const db = client.db('Bazarica');
    const users = db.collection('users');

    const user = await users.findOne({
      email,
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return redirectWithStatus('invalid');
    }

    await users.updateOne(
      { _id: user._id },
      {
        $set: {
          isEmailVerified: true,
          emailVerifiedAt: new Date(),
          updatedAt: new Date(),
        },
        $unset: {
          emailVerificationTokenHash: '',
          emailVerificationExpiresAt: '',
        },
      },
    );

    return redirectWithStatus('success');
  } catch (error) {
    console.error('Email verification error:', error);
    return redirectWithStatus('error');
  }
}