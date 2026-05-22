import { authOptions } from '@/lib/auth';
import { getServerSession } from 'next-auth';
import React from 'react'
import { get } from 'react-hook-form'
import MyProducts from '../../components/Myproducts';


export default async function page() {
  let session = null;
  try {
    session = await getServerSession(authOptions);
  } catch (err) {
    console.error("getServerSession error on seller page:", err);
    session = null;
  }

  if (!session) {
    return (
      <div className="p-6">
        <p className="text-red-600">Unable to verify session. Please sign in again.</p>
      </div>
    );
  }

  return (
    <div>
      <MyProducts vendorId={session.user.id} />
    </div>
  )
}