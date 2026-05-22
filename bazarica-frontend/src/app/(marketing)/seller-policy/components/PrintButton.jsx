
"use client";

import React from 'react';




const PrintButton = () => {
  return (
    <button 
      onClick={() => window.print()} 
      className="text-slate-500 border-2 border-primary p-2 rounded-lg hover:text-orange-600 text-sm font-medium transition-colors no-print"
    >
      Download or Print Policy (PDF)
    </button>
  );
};

export default PrintButton;