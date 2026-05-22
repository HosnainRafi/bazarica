'use client';
import { SessionProvider } from 'next-auth/react';
import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import {
  clearAddressList,
  clearSelectedAddress,
} from '../../../redux/slices/addressSlice';
import { useGetMyCartsQuery } from '../../../redux/slices/cartApi/cartApi';
import { clearCart, setCart } from '../../../redux/slices/cartApi/cartSlices';
import { clearSelectedCartIds } from '../../../redux/slices/checkoutSlice';

function clearUserLocalStorage() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('checkoutData');
  localStorage.removeItem('userLocation');
  localStorage.removeItem('selectedAddress');
}

export default function SessionWrapper({ children, session }) {
  const dispatch = useDispatch();
  const email = session?.user?.email;
  const role = session?.user?.role;
  const prevEmailRef = useRef(email);

  // Clear all user-scoped state when the logged-in user changes
  useEffect(() => {
    const prevEmail = prevEmailRef.current;
    prevEmailRef.current = email;

    if (prevEmail && prevEmail !== email) {
      dispatch(clearCart());
      dispatch(clearSelectedCartIds());
      dispatch(clearSelectedAddress());
      dispatch(clearAddressList());
      clearUserLocalStorage();
    }
  }, [email, dispatch]);

  const { data: cartData } = useGetMyCartsQuery(email, {
    skip: !email || role !== 'user',
  });

  useEffect(() => {
    if (email && role === 'user' && cartData) {
      dispatch(setCart(cartData));
    } else if (!email || role !== 'user') {
      dispatch(clearCart());
    }
  }, [email, role, cartData, dispatch]);

  return <SessionProvider session={session}>{children}</SessionProvider>;
}
