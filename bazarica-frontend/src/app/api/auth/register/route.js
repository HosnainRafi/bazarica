// app/api/auth/register/route.js
import crypto from 'crypto';
import { authOptions } from '@/lib/auth';
import { hash } from 'bcryptjs';
import { getServerSession } from 'next-auth';
import clientPromise from '../../../../lib/mongodb';
import { transporter } from '@/lib/mailer';
const { ObjectId } = require('mongodb');

const ALLOWED_GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(\+?88)?01[3-9]\d{8}$/;

function createJsonResponse(payload, status) {
  return new Response(JSON.stringify(payload), { status });
}

function normaliseRegistrationPayload(body) {
  return {
    name: body?.name?.trim() || '',
    email: body?.email?.trim().toLowerCase() || '',
    password: body?.password || '',
    phone: body?.phone?.trim() || '',
    gender: body?.gender?.trim().toLowerCase() || '',
    dateOfBirth: body?.dateOfBirth || '',
    address: body?.address?.trim() || '',
    captchaToken: body?.captchaToken || '',
  };
}

function validateRegistrationPayload(payload) {
  if (
    !payload.name ||
    !payload.email ||
    !payload.password ||
    !payload.phone ||
    !payload.gender ||
    !payload.dateOfBirth ||
    !payload.address ||
    !payload.captchaToken
  ) {
    return 'All registration fields are required';
  }

  if (!EMAIL_REGEX.test(payload.email)) {
    return 'Enter a valid email address';
  }

  if (payload.password.length < 8) {
    return 'Password must be at least 8 characters';
  }

  if (!PHONE_REGEX.test(payload.phone)) {
    return 'Enter a valid phone number';
  }

  if (!ALLOWED_GENDERS.includes(payload.gender)) {
    return 'Select a valid gender';
  }

  if (Number.isNaN(Date.parse(payload.dateOfBirth))) {
    return 'Enter a valid date of birth';
  }

  return null;
}

async function verifyTurnstileToken(token, remoteIp) {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;

  if (!secretKey) {
    throw new Error('Turnstile is not configured');
  }

  const formData = new URLSearchParams({
    secret: secretKey,
    response: token,
  });

  if (remoteIp) {
    formData.set('remoteip', remoteIp);
  }

  const verificationResponse = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    },
  );

  if (!verificationResponse.ok) {
    throw new Error('Captcha verification failed');
  }

  const verificationResult = await verificationResponse.json();
  return Boolean(verificationResult.success);
}

function buildVerificationEmail({ name, verificationLink }) {
  return `
    <div style="font-family: Inter, system-ui, sans-serif; background: #f8fafc; margin: 0; padding: 0;">
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
        <tr>
          <td align="center" style="padding: 32px 16px;">
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width: 600px; background: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 24px 80px rgba(15, 23, 42, 0.14);">
              <tr>
                <td style="padding: 32px; text-align: center;">
                  <h1 style="margin: 0 0 10px; font-size: 32px; font-weight: 800; letter-spacing: -0.5px; color: #FF4647; line-height: 1.2;">Bazarica</h1>
                  <p style="margin: 0; font-size: 13px; color: #94a3b8; letter-spacing: 0.4px;">Smart Shopping Experience</p>
                  <h2 style="margin: 24px 0 0; font-size: 26px; font-weight: 700; color: #111827;">Verify your email address</h2>
                  <p style="margin: 18px auto 0; max-width: 460px; color: #475569; font-size: 15px; line-height: 1.7;">
                    Hi ${name || 'there'}, your Bazarica account is almost ready. Please confirm your email address to activate your sign-in.
                  </p>
                </td>
              </tr>
              <tr>
                <td align="center" style="padding: 0 32px 32px;">
                  <a href="${verificationLink}" style="display: inline-flex; align-items: center; justify-content: center; background: #FF4647; color: #ffffff; text-decoration: none; border-radius: 999px; padding: 14px 28px; font-size: 15px; font-weight: 600; box-shadow: 0 14px 30px rgba(255, 70, 71, 0.18);">
                    Verify Email
                  </a>
                </td>
              </tr>
              <tr>
                <td style="padding: 0 32px 28px; color: #475569; font-size: 15px; line-height: 1.8;">
                  <p style="margin: 0 0 14px;">If the button does not work, copy and paste the link below into your browser:</p>
                  <p style="margin: 0; word-break: break-all; color: #0f172a;">${verificationLink}</p>
                  <p style="margin: 24px 0 0;">This link expires in 24 hours.</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 0 32px 32px; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 13px;">
                  <p style="margin: 0;">Thanks,<br/>The Bazarica Team</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `;
}

export async function POST(req) {
  const session = await getServerSession(authOptions);

  //   if (!session || !session.user?.id) {
  //   return new Response(JSON.stringify({ error: "Unauthorized" }), {
  //     status: 401,
  //   });
  // }
  try {
    const body = await req.json();
    const payload = normaliseRegistrationPayload(body);
    const validationError = validateRegistrationPayload(payload);

    if (validationError) {
      return createJsonResponse({ error: validationError }, 400);
    }

    const forwardedFor = req.headers.get('x-forwarded-for');
    const remoteIp = forwardedFor?.split(',')[0]?.trim();
    const isCaptchaValid = await verifyTurnstileToken(
      payload.captchaToken,
      remoteIp,
    );

    if (!isCaptchaValid) {
      return createJsonResponse({ error: 'Captcha verification failed' }, 400);
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenHash = crypto
      .createHash('sha256')
      .update(verificationToken)
      .digest('hex');
    const verificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const client = await clientPromise;
    const db = client.db('Bazarica');
    const users = db.collection('users');

    const existing = await users.findOne({ email: payload.email });
    if (existing) {
      return createJsonResponse({ error: 'User already exists' }, 400);
    }

    const hashed = await hash(payload.password, 10);
    const result = await users.insertOne({
      name: payload.name,
      email: payload.email,
      password: hashed,
      phone: payload.phone,
      gender: payload.gender,
      dateOfBirth: payload.dateOfBirth,
      address: payload.address,
      role: 'user',
      authProvider: 'credentials',
      isEmailVerified: false,
      emailVerifiedAt: null,
      emailVerificationTokenHash: verificationTokenHash,
      emailVerificationExpiresAt: verificationExpiresAt,
      image: null,
      profile_photo: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const verificationBaseUrl = process.env.NEXTAUTH_URL;
    if (!verificationBaseUrl) {
      await users.deleteOne({ _id: result.insertedId });
      throw new Error('NEXTAUTH_URL is not configured');
    }

    const verificationLink = `${verificationBaseUrl}/api/auth/verify-email?token=${verificationToken}&email=${encodeURIComponent(payload.email)}`;

    try {
      await transporter.sendMail({
        from: `"Bazarica Support" <${process.env.EMAIL_USER}>`,
        to: payload.email,
        subject: 'Verify your Bazarica account',
        html: buildVerificationEmail({
          name: payload.name,
          verificationLink,
        }),
      });
    } catch (mailError) {
      await users.deleteOne({ _id: result.insertedId });
      throw mailError;
    }

    return createJsonResponse(
      {
        ok: true,
        message: 'Registration successful. Please verify your email before signing in.',
      },
      201,
    );
  } catch (err) {
    return createJsonResponse(
      { error: err.message || 'Registration failed' },
      500,
    );
  }
}
// ========================= GET ALL USERS (GET) Or By ID =========================
export async function GET(req) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
    });
  }

  try {
    const client = await clientPromise;
    const db = client.db('Bazarica');
    const users = db.collection('users');

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    // ================= CASE 1: ID PROVIDED =================
    if (id) {
      // ID valid check
      if (!ObjectId.isValid(id)) {
        return new Response(JSON.stringify({ error: 'Invalid ID' }), {
          status: 400,
        });
      }

      // admin হলে যেকোনো user দেখতে পারবে
      if (session.user.role === 'admin') {
        const user = await users.findOne(
          { _id: new ObjectId(id) },
          {
            projection: {
              password: 0,
              resetToken: 0,
              resetTokenExpire: 0,
              emailVerificationTokenHash: 0,
              emailVerificationExpiresAt: 0,
            },
          },
        );

        if (!user) {
          return new Response(JSON.stringify({ error: 'User not found' }), {
            status: 404,
          });
        }

        return new Response(JSON.stringify(user), { status: 200 });
      }

      // normal user → only নিজের data
      if (id !== session.user.id) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403,
        });
      }

      const user = await users.findOne(
        { _id: new ObjectId(session.user.id) },
        {
          projection: {
            password: 0,
            resetToken: 0,
            resetTokenExpire: 0,
            emailVerificationTokenHash: 0,
            emailVerificationExpiresAt: 0,
          },
        },
      );

      return new Response(JSON.stringify(user), { status: 200 });
    }

    // ================= CASE 2: NO ID =================

    //  admin, seller, user সবাই all users দেখতে পারবে
    if (!['admin', 'seller', 'user'].includes(session.user.role)) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
      });
    }

    const allUsers = await users
      .find(
        {},
        {
          projection: {
            password: 0,
            resetToken: 0,
            resetTokenExpire: 0,
            emailVerificationTokenHash: 0,
            emailVerificationExpiresAt: 0,
          },
        },
      )
      .toArray();

    return new Response(JSON.stringify(allUsers), { status: 200 });
  } catch (err) {
    console.error('Error fetching users:', err);
    return new Response(JSON.stringify({ error: 'Failed to fetch users' }), {
      status: 500,
    });
  }
}

// ========================= UPDATE USER ROLE (PATCH) =========================
export async function PATCH(req) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
    });
  }
  try {
    const body = await req.json();
    const { id, role } = body; // expected: { id: "userId", role: "admin" }

    if (!id || !role) {
      return new Response(
        JSON.stringify({ error: 'Missing user ID or role' }),
        { status: 400 },
      );
    }

    const client = await clientPromise;
    const db = client.db('Bazarica');
    const users = db.collection('users');

    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: { role } },
    );

    if (result.matchedCount === 0) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
      });
    }

    return new Response(
      JSON.stringify({ message: 'User role updated successfully' }),
      { status: 200 },
    );
  } catch (err) {
    console.error('Error updating user role:', err);
    return new Response(
      JSON.stringify({ error: 'Failed to update user role' }),
      { status: 500 },
    );
  }
}

// ========================= DELETE USER (DELETE) =========================
export async function DELETE(req) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
    });
  }

  if (session.user.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
    });
  }

  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return new Response(JSON.stringify({ error: 'Missing user ID' }), {
        status: 400,
      });
    }

    if (!ObjectId.isValid(id)) {
      return new Response(JSON.stringify({ error: 'Invalid ID' }), {
        status: 400,
      });
    }

    if (id === session.user.id) {
      return new Response(JSON.stringify({ error: 'Cannot delete yourself' }), {
        status: 400,
      });
    }

    const client = await clientPromise;
    const db = client.db('Bazarica');
    const users = db.collection('users');

    const result = await users.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
      });
    }

    return new Response(
      JSON.stringify({ message: 'User deleted successfully' }),
      { status: 200 },
    );
  } catch (err) {
    console.error('Error deleting user:', err);
    return new Response(JSON.stringify({ error: 'Failed to delete user' }), {
      status: 500,
    });
  }
}
