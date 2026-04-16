'use client';

export function AuraBackground() {
  return (
    <div className="fixed inset-0 -z-50 overflow-hidden bg-background">
      {/* Aurora Layers */}
      <div className="absolute inset-0 opacity-30 mix-blend-screen">
        <div className="absolute -top-[20%] -left-[10%] w-[80%] h-[80%] bg-primary/10 blur-[160px] animate-aurora-slow" />
        <div className="absolute top-[10%] -right-[10%] w-[70%] h-[90%] bg-orange-950/15 blur-[160px] animate-aurora-medium" />
        <div className="absolute -bottom-[20%] left-[20%] w-[90%] h-[70%] bg-zinc-800/10 blur-[160px] animate-aurora-fast" />
      </div>

      {/* High-Fidelity Noise / Grain */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:60px_60px]" />
      
      {/* Vignette */}
      <div className="absolute inset-0 bg-radial-vignette" />

      <style jsx>{`
        @keyframes aurora-1 {
          0%, 100% { transform: translate(0, 0) scale(1); rotate: 0deg; }
          50% { transform: translate(100px, 40px) scale(1.1); rotate: 2deg; }
        }
        @keyframes aurora-2 {
          0%, 100% { transform: translate(0, 0) scale(1.1); rotate: 0deg; }
          50% { transform: translate(-80px, 60px) scale(1); rotate: -2deg; }
        }
        @keyframes aurora-3 {
          0%, 100% { transform: translate(0, 0) scale(1); rotate: 0deg; }
          50% { transform: translate(40px, -100px) scale(1.2); rotate: 1deg; }
        }
        .animate-aurora-slow { animation: aurora-1 40s ease-in-out infinite; }
        .animate-aurora-medium { animation: aurora-2 30s ease-in-out infinite; }
        .animate-aurora-fast { animation: aurora-3 50s ease-in-out infinite; }
        .bg-radial-vignette {
          background: radial-gradient(circle at center, transparent 0%, rgba(2, 6, 23, 0.95) 100%);
        }
      `}</style>
    </div>
  );
}
