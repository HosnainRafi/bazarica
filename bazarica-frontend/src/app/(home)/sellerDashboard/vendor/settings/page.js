import React from 'react'
import VendorProfilePage from '../../components/VendorProfilePage';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export default async function page() {
    // let session = null;
    //   try {
    //     session = await getServerSession(authOptions);
    //   } catch (err) {
    //     console.error("getServerSession error on seller page:", err);
    //     session = null;
    //   }
    
    //   if (!session) {
    //     return (
    //       <div className="p-6">
    //         <p className="text-red-600">Unable to verify session. Please sign in again.</p>
    //       </div>
    //     );
    //   }
  return (
    // <div><VendorProfilePage session = {session}/></div>
    <div className='text-center mt-10'> Comming soon..</div>
  )
}
