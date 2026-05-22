'use client';

import axios from 'axios';
import {
  Heart,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  User,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  clearAddressList,
  clearSelectedAddress,
} from '../../../redux/slices/addressSlice';
import { removeUser } from '../../../redux/slices/authSlices';
import { useGetMyCartsQuery } from '../../../redux/slices/cartApi/cartApi';
import { clearCart } from '../../../redux/slices/cartApi/cartSlices';
import { clearSelectedCartIds } from '../../../redux/slices/checkoutSlice';
import { useGetMyOrderQuery } from '../../../redux/slices/orderApi/orderApi';

export default function MobileProfilePage({ session }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const email = session?.user?.email;

  const [user, setUser] = useState(null);
  const { data: carts } = useGetMyCartsQuery(email, { skip: !email });
  const { data: orders } = useGetMyOrderQuery(email, { skip: !email });

  useEffect(() => {
    if (!session) return;
    const fetchUser = async () => {
      try {
        const res = await axios.get('/api/auth/user/update');
        setUser(res.data);
      } catch (err) {
        console.error('User fetch failed', err);
      }
    };
    fetchUser();
  }, [session]);

  const requireAuth = (href) => {
    if (!session) router.replace('/login');
    else router.push(href);
  };

  const handleLogout = async () => {
    // server logout api
    await fetch('/api/auth/signout', { method: 'POST' });
    dispatch(clearCart());
    dispatch(clearSelectedCartIds());
    dispatch(clearSelectedAddress());
    dispatch(clearAddressList());
    localStorage.removeItem('checkoutData');
    localStorage.removeItem('userLocation');
    localStorage.removeItem('selectedAddress');
    dispatch(removeUser());
    router.replace('/login');
  };

  return (
    <div className='md:hidden min-h-screen  pb-24'>
      {/* HEADER */}
      <div className='bg-white px-4 py-4 rounded-b-3xl shadow'>
        <div className='flex items-center gap-4'>
          <div className='w-14 h-14 rounded-full overflow-hidden bg-red-100 flex items-center justify-center'>
            {user?.profile_photo ? (
              <Image
                src={user.profile_photo}
                alt={user?.name || 'User'}
                width={56}
                height={56}
                className='w-full h-full object-cover'
              />
            ) : (
              <User className='w-6 h-6 text-primary' />
            )}
          </div>
          <div className='flex-1 min-w-0'>
            <h2 className='font-semibold text-gray-900 truncate'>
              {user?.name || 'Guest User'}
            </h2>
            <p className='text-xs text-gray-500 capitalize'>
              {session?.user?.role || 'guest'}
            </p>
          </div>
          <span className='text-xs px-3 py-1 border border-primary text-primary rounded-full'>
            Entry
          </span>
        </div>
        <div className='flex gap-4 mt-4'>
          <StatCard
            icon={ShoppingCart}
            label='Cart'
            value={carts?.length || 0}
          />
          <StatCard icon={Package} label='Orders' value={orders?.length || 0} />
        </div>
      </div>

      {/* MENU */}
      <div className='mt-4 bg-white mx-3 rounded-2xl p-2 space-y-1'>
        <ProfileButton
          icon={Package}
          label='My Orders'
          onClick={() => requireAuth('/user-dashboard/my-orders')}
        />
        <ProfileButton
          icon={Heart}
          label='My Favorites'
          onClick={() => requireAuth('/user-dashboard/my-favorites')}
        />

        <ProfileButton
          icon={User}
          label='Account Information'
          onClick={() => requireAuth('/user-dashboard/profile')}
        />
        <ProfileButton
          icon={Settings}
          label='Settings'
          onClick={() => requireAuth('/user-dashboard/settings')}
        />
      </div>

      {/* LOGOUT / LOGIN */}
      <div className='mx-3 mt-4'>
        {session ? (
          <button
            onClick={handleLogout}
            className='w-full flex items-center gap-3 px-4 py-3 text-primary font-semibold rounded-xl bg-white'
          >
            <LogOut size={18} /> Log Out
          </button>
        ) : (
          <button
            onClick={() => router.replace('/login')}
            className='w-full flex items-center gap-3 px-4 py-3 text-primary font-semibold rounded-xl bg-white'
          >
            <User size={18} /> Login
          </button>
        )}
      </div>
    </div>
  );
}

function ProfileButton({ icon: Icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className='w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-pink-50'
    >
      <Icon size={18} className='text-gray-700' />
      <span className='text-sm font-medium text-gray-800'>{label}</span>
    </button>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className='flex-1 bg-red-50 rounded-xl px-3 py-2 flex items-center gap-3'>
      <div className='w-8 h-8 rounded-full bg-white shadow flex items-center justify-center text-primary'>
        <Icon size={16} />
      </div>
      <div>
        <p className='text-xs text-gray-500'>{label}</p>
        <p className='text-lg font-bold text-gray-900'>{value}</p>
      </div>
    </div>
  );
}
