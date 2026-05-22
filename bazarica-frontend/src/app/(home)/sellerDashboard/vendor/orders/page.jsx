import { authOptions } from '@/lib/auth';
import { getServerSession } from 'next-auth';
import React from 'react'
import VendorOrdersPage from '../../components/VendorOrdersPage';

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
    //console.log("Seller Dashboard Session:", session);
  
    return (
      <div>
     <VendorOrdersPage session = {session}/>  
         </div>
    )
}
