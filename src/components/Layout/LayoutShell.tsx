import React from 'react';

const LayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen w-screen bg-[#0B0F19] text-slate-200 overflow-hidden">
      {/* Sidebar removed. Main content takes full width. */}
      <div className="flex-1 flex flex-col h-full transition-all duration-300 relative z-0 print:ml-0">
        {children}
      </div>
    </div>
  );
};

export default LayoutShell;