// app/api/auth/[...nextauth]/route.js
import NextAuth from "next-auth";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { compare } from "bcryptjs";
import { SignJWT } from "jose";


import clientPromise from "@/lib/mongodb";

// --- Helper: backend-verifyable JWT sign (Express এ verify করবে) ---
async function signBackendJwt(payload) {
  const secret = process.env.BACKEND_JWT_SECRET;
  if (!secret) throw new Error("Missing BACKEND_JWT_SECRET");

  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(new TextEncoder().encode(secret));
}

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise),

  providers: [
    // --- Email/Password ---
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) return null;

          const client = await clientPromise;
          const db = client.db("Bazarica");
          const users = db.collection("users");

          const user = await users.findOne({
            email: credentials.email.trim().toLowerCase(),
          });
          if (!user) return null;

          if (user.authProvider !== "google" && !user.isEmailVerified) {
            throw new Error("Please verify your email before signing in.");
          }

          if (!user.password) {
            return null;
          }

          const ok = await compare(credentials.password, user.password);
          if (!ok) return null;

          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role || "user",
            image: user.profile_photo || user.image || null,
            profile_photo: user.profile_photo || user.image || null,
            storeId: user.storeId || null,
            areaId: user.areaId || null,
            phone: user.phone || null,
            gender: user.gender || null,
            address: user.address || null,
            dateOfBirth: user.dateOfBirth || null,
            isEmailVerified: Boolean(user.isEmailVerified),
          };
        } catch (e) {
          console.error("authorize error:", e);
          throw e;
        }
      },
    }),

    // --- Google OAuth ---
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],

  pages: {
    signIn: "/login",
    error: "/login",
  },

  callbacks: {
    // Google সাইন-ইন এ ইউজার না থাকলে ইনসার্ট + default role=user
    async signIn({ user, account }) {
      try {
        if (account?.provider === "google" && user?.email) {
          const client = await clientPromise;
          const db = client.db("Bazarica");
          const users = db.collection("users");

          const existing = await users.findOne({ email: user.email });
          if (!existing) {
            await users.insertOne({
              name: user.name,
              email: user.email,
              role: "user",
              image: user.image,
              profile_photo: user.image,
              phone: "",
              gender: "",
              address: "",
              dateOfBirth: "",
              storeId: null,
              areaId: null,
              authProvider: "google",
              isEmailVerified: true,
              emailVerifiedAt: new Date(),
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          } else if (!existing.isEmailVerified) {
            await users.updateOne(
              { _id: existing._id },
              {
                $set: {
                  isEmailVerified: true,
                  emailVerifiedAt: new Date(),
                  updatedAt: new Date(),
                },
              },
            );
          }
        }
        return true;
      } catch (e) {
        console.error("signIn callback error:", e);
        return false;
      }
    },

    // 🔐 JWT এর মধ্যে id/role রাখছি + backendJwt তৈরি করছি
    async jwt({ token, user, trigger, session }) {
  // ✅ First login
  if (user) {
    token.id = user.id || user._id?.toString();
    token.role = user.role || "user";
    token.email = user.email;
    token.name = user.name || null;
    token.storeId = user.storeId || null;
    token.areaId = user.areaId || null;
    token.phone = user.phone || null;
    token.gender = user.gender || null;
    token.address = user.address || null;
    token.dateOfBirth = user.dateOfBirth || null;
    token.profilePhoto = user.profile_photo || user.image || null;
    token.isEmailVerified = Boolean(user.isEmailVerified);
  }

  //  THIS IS THE MISSING PART
  if (trigger === "update" && session?.storeId && session?.areaId) {
    token.storeId = session.storeId;
    token.areaId = session.areaId;
  }
  

  // backend JWT (unchanged)
  if (!token.backendJwt && token?.id) {
    token.backendJwt = await signBackendJwt({
      sub: token.id,
      role: token.role || "user",
      email: token.email,
    });
  }

  return token;
},

    //  Session এ এক্সপোজ: client/SSR থেকে ব্যবহারযোগ্য
   async session({ session, token, newSession }) {
  try {
    if (!session.user) session.user = {};

    session.user.id = token.id;
    session.user.role = token.role;
    session.user.name = token.name ?? session.user.name ?? null;
    session.user.email = token.email ?? session.user.email ?? null;
    session.user.phone = token.phone ?? null;
    session.user.gender = token.gender ?? null;
    session.user.address = token.address ?? null;
    session.user.dateOfBirth = token.dateOfBirth ?? null;
    session.user.profile_photo = token.profilePhoto ?? null;
    session.user.image = token.profilePhoto ?? session.user.image ?? null;
    session.user.isEmailVerified = Boolean(token.isEmailVerified);

    // 🔥 THIS LINE IS THE FIX
    session.user.storeId =
      newSession?.storeId ?? token.storeId ?? null;
      session.user.areaId =
      newSession?.areaId ?? token.areaId ?? null;

    session.accessToken = token.backendJwt || null;
    return session;
  } catch (e) {
    console.error("session callback error:", e);
    return session;
  }
}
  },

 session: {
  strategy: "jwt",
  maxAge: 1 * 24 * 60 * 60, // 7 days
},
jwt: {
  maxAge: 1 * 24 * 60 * 60,
},
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
