import { Headphones, Mail, MapPin, Phone } from 'lucide-react';
import { FaFacebookF, FaTwitter } from 'react-icons/fa';

import Image from 'next/image';
import Link from 'next/link';
import logo from '../../../public/logo/Logo1.png';

export default function Footer() {
  return (
    <footer className='hidden lg:block bg-[#FF4647] text-white pt-8 pb-8  px-4'>
      <div className=' grid grid-cols-1 md:grid-cols-4 gap-12 max-w-[1370px] mx-auto'>
        {/* Brand + Info */}
        <div className='space-y-4'>
          <Link href='/' className='flex items-center  gap-0'>
            <div className='relative w-25 h-16  md:w-50  -mr-3'>
              <Image
                src={logo}
                alt='Bazarica Logo'
                fill
                className='object-cover w-full h-50'
              />
            </div>
          </Link>

          <p className='text-white text-sm leading-relaxed'>
            Your marketplace, always simple, safe & fast. Verified products,
            delivered to you with just one click.
          </p>

          <ul className='space-y-2 text-sm '>
            <li className='flex items-center gap-2 '>
              <p className='bg-white text-[#FF4647] p-1 rounded-full'>
                <MapPin className='w-5 h-5 ' />
              </p>
              Betgari Bazar, Gangachara, Rangpur, Bangladesh (Bazarica Warehouse
              - Operated By Arpon Enterprise )
            </li>

            <li className='flex items-center gap-2'>
              <p className='bg-white text-[#FF4647] p-1 rounded-full'>
                <Phone className='w-5 h-5' />
              </p>
              +8809617398600
            </li>

            <li className='flex items-center gap-2'>
              <p className='bg-white text-[#FF4647] p-1 rounded-full'>
                <Mail className='w-5 h-5' />
              </p>
              info@bazaricabd.com
            </li>
          </ul>
        </div>

        {/* ABOUT */}
        <div>
          <h3 className='font-semibold mb-3 text-lg'>ABOUT</h3>
          <ul className='space-y-2 text-sm text-white'>
            <li>
              <Link className='' href='/about'>
                About Us
              </Link>
            </li>
            <li>
              <Link className='' href='/terms&conditions'>
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link className='' href='/refund&return'>
                Refund & Return Policy
              </Link>
            </li>
            <li>
              <Link className='' href='/privacy&policy'>
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* HELP */}
        <div>
          <h3 className='font-semibold mb-3 text-lg'>HELP</h3>
          <ul className='space-y-2 text-sm text-white'>
            <li>
              <Link className='' href='/helpSupport'>
                Contact Us
              </Link>
            </li>
            <li>
              <Link className='' href='/faq'>
                FAQ
              </Link>
            </li>
            <li>
              <a className='' href='#'>
                How to Buy
              </a>
            </li>
            {/* <li><a className="hover:text-orange-500" href="#">Sell on Packly</a></li>
            <li><a className="hover:text-orange-500" href="#">Packly University</a></li> */}
          </ul>
        </div>

        {/* Support + Social Icons */}
        <div className='space-y-6'>
          <div>
            <h3 className='font-semibold mb-2 text-lg'>Need Support?</h3>

            <a
              href='tel:+8809617398600'
              className='flex items-center justify-center gap-2 text-sm text-white border border-white rounded-lg px-5 py-3 hover:bg-white hover:text-[#FF4647]  transition-all  '
            >
              <Headphones className='w-5 h-5 ' />
              +8809617398600
            </a>
          </div>

          {/* Follow Us Section under Need Support */}
          <div className='mt-8'>
            <p className='text-md  font-semibold mb-3 text-white'>
              Follow us on
            </p>

            <div className='flex gap-4 '>
              <p className='bg-white  text-[#FF4647] p-2 rounded-full hover:text-blue-500 '>
                <a
                  href='https://www.facebook.com/bazarica.com.bd'
                  target='_blank'
                  rel='noopener noreferrer'
                  className=' transition '
                >
                  <FaFacebookF className='h-5 w-5' />
                </a>
              </p>

              {/* <p className='bg-white text-[#FF4647] p-2 rounded-full hover:text-blue-500'>
                <a
                  href='https://x.com/bazaricabd'
                  target='_blank'
                  rel='noopener noreferrer'
                  className=' transition'
                >
                  <FaTwitter className='w-5 h-5' />
                </a>
              </p> */}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className='border-t border-white mt-5 pt-5'>
        <p className='text-sm text-white text-center leading-relaxed'>
          © 2026 <span className='font-semibold'>Bazarica</span>. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
