import React from 'react';
import AddProductForm from '../../components/AddProductForm';
import { authOptions } from '@/lib/auth';
import { getServerSession } from 'next-auth';

const page = async () => {
    let session = null;
    try {
        session = await getServerSession(authOptions);
    } catch (err) {
       // console.error('getServerSession error on add-product page:', err);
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
        <div className="">
            <AddProductForm session={session} />
        </div>
    );
};

export default page;