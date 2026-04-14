import Link from 'next/link';
import { AppShell } from '@/components/AppShell';

export default function HomePage() {
  return (
    <AppShell>
      {/* 
        V5 Aesthetic Upgrades:
        - Cinematic Video Background with low-opacity dark wash
        - True Grid Background with radial fade mask
        - Intensified Auroras
        - Sharper text gradients & box shadows
        - Added Features Arsenal & Call To Action Sections
      */}

      {/* Cinematic Video Background Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-80"
        >
          <source src="/media/background.mp4" type="video/mp4" />
        </video>
        {/* Lighter overlay to ensure the video pops heavily through the dashboard */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/80"></div>
      </div>
      
      {/* Intense Grid Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_40%,transparent_100%)]"></div>
      </div>

      {/* Global edge-to-edge Aurora Background */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-80">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/30 rounded-full blur-[150px] mix-blend-screen animate-blob"></div>
        <div className="absolute top-[10%] right-[-10%] w-[40%] h-[50%] bg-secondary/30 rounded-full blur-[150px] mix-blend-screen animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[50%] h-[50%] bg-accent/20 rounded-full blur-[150px] mix-blend-screen animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 w-full pt-20 pb-24 md:pt-32 flex flex-col justify-center min-h-[85vh]">
        
        {/* Top Hero Section */}
        <div className="mb-16 w-full max-w-[1400px] px-8 2xl:px-16 opacity-0 animate-slideUp text-center mx-auto flex flex-col items-center">
          
          <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 backdrop-blur-md px-6 py-2.5 text-xs font-black tracking-[0.2em] text-primary uppercase shadow-[0_0_30px_rgba(168,85,247,0.2)] mb-8 transition-transform hover:scale-105">
            <span className="relative flex h-2 w-2 mr-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            The Arena Is Open
          </div>
          
          <h1 className="text-6xl md:text-[8rem] font-black leading-[1] tracking-tighter text-white drop-shadow-2xl relative">
            <div className="absolute -inset-x-20 top-1/2 -z-10 h-[50%] -translate-y-1/2 bg-primary/20 blur-[100px] rounded-full hidden md:block"></div>
            Code.<br className="md:hidden"/> Clash. <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-secondary drop-shadow-[0_0_40px_rgba(244,63,94,0.3)] animate-pulseGlow pb-4">
              Conquer.
            </span>
          </h1>
          <p className="mt-8 text-xl md:text-2xl leading-relaxed text-zinc-300 max-w-4xl font-medium drop-shadow-md">
            Join instantly. Battle opponents in <span className="text-white font-bold">real-time</span>. Witness your code execute under pressure and rank up on the global leaderboard.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 mt-14">
            <Link className="group relative inline-flex h-16 items-center justify-center overflow-hidden rounded-full bg-white text-background px-10 font-bold shadow-[0_0_40px_rgba(255,255,255,0.4)] transition-all hover:scale-105 hover:shadow-[0_0_60px_rgba(255,255,255,0.6)] active:scale-95" href="/matchmaking">
              <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-12deg)_translateX(-100%)] group-hover:duration-1000 group-hover:[transform:skew(-12deg)_translateX(100%)]">
                <div className="relative h-full w-10 bg-black/10" />
              </div>
              <span className="text-lg tracking-wide group-hover:text-primary transition-colors">Enter Matchmaking</span>
            </Link>
            <Link className="inline-flex h-16 items-center justify-center rounded-full border border-white/20 bg-white/5 px-10 font-bold text-white backdrop-blur-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] transition-all hover:border-white/40 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]" href="/problems">
              <span className="text-lg tracking-wide">Practice Solo</span>
            </Link>
          </div>
        </div>

        {/* Live System Stats Ticker */}
        <div className="w-full border-y border-white/5 bg-surface/50 backdrop-blur-xl py-4 mb-20 overflow-hidden flex whitespace-nowrap opacity-0 animate-slideUp" style={{ animationDelay: '0.1s' }}>
          <div className="flex w-max animate-[shimmer_20s_infinite_linear]">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-16 px-8 items-center text-sm font-bold text-zinc-400 uppercase tracking-widest">
                <div className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]"></div>10,000+ Active Users</div>
                <div className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_rgba(168,85,247,0.8)]"></div>1,240 Problems</div>
                <div className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_10px_rgba(6,182,212,0.8)]"></div>Sub-Millisecond Execution</div>
                <div className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-accent shadow-[0_0_10px_rgba(244,63,94,0.8)]"></div>Global Matchmaking</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Glassmorphism Tiles - NOW 95% WIDTH TO ELIMINATE GAPS */}
        <div className="flex flex-col gap-6 w-[95%] max-w-[1800px] mx-auto relative z-20 px-2 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Tile 1 */}
            <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-surface/40 p-10 md:p-12 backdrop-blur-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] transition-all duration-500 hover:border-primary/50 hover:bg-surface-elevated/60 hover:shadow-[0_0_50px_rgba(168,85,247,0.2)] hover:-translate-y-2 opacity-0 animate-slideUp" style={{ animationDelay: '0.2s' }}>
              <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-secondary/40 blur-[60px] transition-all duration-700 group-hover:bg-secondary/60 group-hover:scale-150"></div>
              <div className="relative z-10 w-full">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/20 shadow-inner mb-8 border border-secondary/30 text-2xl">⚡️</div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-secondary drop-shadow-md">Lightning Fast</h3>
                <p className="mt-4 text-4xl font-black text-white tracking-tight drop-shadow-sm">Live Execution</p>
                <p className="mt-6 text-lg text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors">Code is judged against extensive test suites in milliseconds via a highly optimized distributed worker queue.</p>
              </div>
            </div>

            {/* Tile 2 */}
            <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-surface/40 p-10 md:p-12 backdrop-blur-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] transition-all duration-500 hover:border-accent/50 hover:bg-surface-elevated/60 hover:shadow-[0_0_50px_rgba(244,63,94,0.2)] hover:-translate-y-2 opacity-0 animate-slideUp md:col-span-1 lg:col-span-2" style={{ animationDelay: '0.3s' }}>
              <div className="absolute right-0 bottom-0 h-full w-2/3 bg-gradient-to-l from-accent/20 to-transparent blur-[60px] transition-all duration-700 group-hover:from-accent/30 group-hover:w-full"></div>
              <div className="relative z-10 flex flex-col h-full w-full">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/20 shadow-inner mb-8 border border-accent/30 text-2xl">👑</div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-accent drop-shadow-md">Global Rating</h3>
                <p className="mt-4 text-4xl font-black text-white tracking-tight drop-shadow-sm">Elo Rating System</p>
                <p className="mt-6 text-lg text-zinc-400 max-w-2xl leading-relaxed group-hover:text-zinc-300 transition-colors">Prove you are the best. With an advanced ELO-based rating system, every match dynamically adjusts your standing in the global leaderboard based on performance and opponent difficulty.</p>
                
                <div className="mt-auto pt-10 flex items-center gap-5 w-full">
                  <div className="h-3 w-full rounded-full bg-black/60 overflow-hidden relative shadow-inner">
                    <div className="h-full bg-gradient-to-r from-accent via-primary to-secondary w-[85%] rounded-full relative">
                      <div className="absolute top-0 right-0 bottom-0 left-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)] -translate-x-full animate-[shimmer_2s_infinite]"></div>
                    </div>
                  </div>
                  <span className="text-sm font-black text-white tracking-widest whitespace-nowrap shadow-[0_0_15px_rgba(255,255,255,0.5)]">TOP 15%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-0 animate-slideUp" style={{ animationDelay: '0.4s' }}>
             {/* Small Tile 1 */}
             <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-surface/40 p-8 md:p-10 backdrop-blur-md shadow-inner transition-all duration-300 hover:bg-surface-elevated hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] hover:-translate-y-1">
               <div className="text-4xl mb-6 opacity-70 group-hover:opacity-100 transition-opacity">📡</div>
               <h4 className="text-2xl font-black text-white tracking-wide">WebSocket Sync</h4>
               <p className="mt-4 text-base text-zinc-400 leading-relaxed">Opponent keystrokes, compiler outputs, and system events sync in true real-time.</p>
             </div>
             {/* Small Tile 2 */}
             <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-surface/40 p-8 md:p-10 backdrop-blur-md shadow-inner transition-all duration-300 hover:bg-surface-elevated hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] hover:-translate-y-1">
               <div className="text-4xl mb-6 opacity-70 group-hover:opacity-100 transition-opacity">🛡️</div>
               <h4 className="text-2xl font-black text-white tracking-wide">Isolated Sandboxing</h4>
               <p className="mt-4 text-base text-zinc-400 leading-relaxed">Code heavily sandboxed using strict constraints to ensure zero-vulnerability testing.</p>
             </div>
             {/* Small Tile 3 */}
             <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-surface/40 p-8 md:p-10 backdrop-blur-md shadow-inner transition-all duration-300 hover:bg-surface-elevated hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] hover:-translate-y-1">
               <div className="text-4xl mb-6 opacity-70 group-hover:opacity-100 transition-opacity">📊</div>
               <h4 className="text-2xl font-black text-white tracking-wide">Detailed Analytics</h4>
               <p className="mt-4 text-base text-zinc-400 leading-relaxed">Visualize your win-rates, optimal algorithms, and weak-points directly from your profile.</p>
             </div>
          </div>

          <div className="mt-16 text-center opacity-0 animate-slideUp" style={{ animationDelay: '0.5s' }}>
             <div className="relative inline-block mt-8 mb-32 w-full">
               <div className="absolute -inset-4 bg-gradient-to-r from-primary via-secondary to-accent blur-[60px] opacity-20 rounded-[4rem]"></div>
               <div className="relative rounded-[4rem] border border-white/10 bg-surface/40 px-10 py-24 md:py-32 backdrop-blur-2xl shadow-2xl flex flex-col items-center justify-center">
                  <h2 className="text-5xl md:text-6xl font-black text-white tracking-tight mb-8">Ready to climb the ladder?</h2>
                  <p className="text-xl text-zinc-300 max-w-3xl text-center mb-14">Stop writing code in isolation. Prove your skills under pressure against human opponents, build your MMR, and conquer the global leaderboard.</p>
                  <Link className="inline-flex h-20 items-center justify-center rounded-full bg-primary px-16 font-black text-white shadow-[0_0_50px_rgba(168,85,247,0.5)] transition-all hover:scale-110 hover:bg-white hover:text-black hover:shadow-[0_0_80px_rgba(255,255,255,0.6)]" href="/matchmaking">
                    <span className="text-xl tracking-widest uppercase">Start Battling Now</span>
                  </Link>
               </div>
             </div>
          </div>
          
        </div>
      </div>
    </AppShell>
  );
}
