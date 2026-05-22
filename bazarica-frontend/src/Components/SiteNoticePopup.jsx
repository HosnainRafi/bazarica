'use client';

import { useEffect, useState } from 'react';

export default function SiteNoticePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(true);

    
  }, []);

  const handleClose = () => {
   
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60">
      <div className="bg-white max-w-md w-full mx-4 rounded-2xl shadow-xl p-6 relative animate-fadeIn">
        <h2 className="text-xl font-bold mb-3 text-center">
          🚧 Site Under Preparation
        </h2>

        <p className="text-gray-700 text-center mb-4">
          Something exciting is on the way
        </p>

        <p className="text-2xl font-bold text-center text-[#FF4647] mb-6">
          Coming Soon!
        </p>

        <p className="text-sm text-gray-500 text-center mb-6">
          You can browse the site, but some features may not work properly until then.
        </p>

        <button
          onClick={handleClose}
          className="w-full bg-[#FF4647] hover:bg-orange-600 text-white py-2 rounded-lg font-medium"
        >
          I Understand
        </button>
      </div>
    </div>
  );
}
