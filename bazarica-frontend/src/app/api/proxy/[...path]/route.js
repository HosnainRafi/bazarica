// src/app/api/proxy/[...path]/route.js
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;
const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET;

export async function GET(req, { params }) {
  const token = await getToken({ req, secret: NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const url = `${BACKEND}/${params.path.join("/")}${req.nextUrl.search}`;

  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token.accessToken ?? token.sub ?? ""}`,
    },
  });

  const data = await resp.text();
  return new NextResponse(data, { status: resp.status, headers: resp.headers });
}

// Example POST handler (optional)
export async function POST(req, { params }) {
  const token = await getToken({ req, secret: NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const url = `${BACKEND}/${params.path.join("/")}${req.nextUrl.search}`;
  const body = await req.text();

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": req.headers.get("content-type") || "application/json",
      Authorization: `Bearer ${token.accessToken ?? token.sub ?? ""}`,
    },
    body,
  });

  const data = await resp.text();
  return new NextResponse(data, { status: resp.status, headers: resp.headers });
}
