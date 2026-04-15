import React from 'react';

export default function RootLoading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
      <div className="relative flex flex-col items-center">
        {/* Cinematic Loader */}
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary/20 border-t-primary shadow-[0_0_50px_rgba(168,85,247,0.3)]"></div>
        <div className="mt-8 text-[10px] font-black tracking-[0.4em] text-white/40 uppercase animate-pulse">
          Establishing Uplink...
        </div>
        
        {/* Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none"></div>
      </div>
    </div>
  );
}
