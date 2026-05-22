import AddProductForm from '@/app/(home)/sellerDashboard/components/AddProductForm'
import { authOptions } from '@/lib/auth';
import { getServerSession } from 'next-auth';
import { useSession } from 'next-auth/react'
import React from 'react'

export default async function AddProducts() {
    const session = await getServerSession(authOptions);
     console.log(session)
  return (
    <div><AddProductForm session={session}/></div>
  )
}
