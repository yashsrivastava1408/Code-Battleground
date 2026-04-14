'use client';

export function AuraBackground() {
  return (
    <div className="fixed inset-0 -z-50 overflow-hidden bg-[#020617]">
      {/* Aurora Layers */}
      <div className="absolute inset-0 opacity-40">
        <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-cyan-500/20 blur-[120px] animate-aurora-slow" />
        <div className="absolute top-[10%] -right-[10%] w-[60%] h-[80%] bg-indigo-500/20 blur-[120px] animate-aurora-medium" />
        <div className="absolute -bottom-[20%] left-[20%] w-[80%] h-[60%] bg-emerald-500/10 blur-[120px] animate-aurora-fast" />
      </div>

      {/* Star Field (Static SVG Overlay) */}
      <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noiseFilter)" />
      </svg>

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px]" />
      
      {/* Vignette */}
      <div className="absolute inset-0 bg-radial-vignette" />

      <style jsx>{`
        @keyframes aurora-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(50px, 20px) scale(1.1); }
        }
        @keyframes aurora-2 {
          0%, 100% { transform: translate(0, 0) scale(1.1); }
          50% { transform: translate(-30px, 40px) scale(1); }
        }
        @keyframes aurora-3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(20px, -50px) scale(1.2); }
        }
        .animate-aurora-slow { animation: aurora-1 20s ease-in-out infinite; }
        .animate-aurora-medium { animation: aurora-2 15s ease-in-out infinite; }
        .animate-aurora-fast { animation: aurora-3 25s ease-in-out infinite; }
        .bg-radial-vignette {
          background: radial-gradient(circle at center, transparent 0%, rgba(2, 6, 23, 0.8) 100%);
        }
      `}</style>
    </div>
  );
}
