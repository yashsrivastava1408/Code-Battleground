import Link from 'next/link';
import { AppShell } from '@/components/AppShell';

export default function HomePage() {
  return (
    <AppShell>
      {/* Cinematic Background Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-60 grayscale-[0.8] contrast-125"
        >
          <source src="/media/background.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/90"></div>
      </div>
      
      {/* Professional Grid Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_30%,transparent_100%)]"></div>
      </div>

      <div className="relative z-10 w-full pt-20 pb-32 md:pt-40 flex flex-col justify-center min-h-[90vh]">
        
        {/* Elite Hero Section */}
        <div className="mb-20 w-full max-w-[1400px] px-8 2xl:px-16 opacity-0 animate-slideUp text-center mx-auto flex flex-col items-center">
          
          <div className="inline-flex items-center rounded-2xl border border-primary/20 bg-primary/5 backdrop-blur-xl px-6 py-3 text-[10px] font-black tracking-[0.4em] text-primary uppercase shadow-[0_0_40px_rgba(245,158,11,0.1)] mb-10">
            <span className="relative flex h-1.5 w-1.5 mr-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
            </span>
            Arena Substrate Online
          </div>
          
          <h1 className="text-7xl md:text-[9rem] font-black leading-[0.9] tracking-tighter text-white drop-shadow-2xl relative italic">
            <div className="absolute -inset-x-20 top-1/2 -z-10 h-[60%] -translate-y-1/2 bg-primary/10 blur-[120px] rounded-full hidden md:block"></div>
            CODE.<br className="md:hidden"/> CLASH. <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-amber-200 to-amber-600 drop-shadow-[0_0_50px_rgba(245,158,11,0.3)] pb-4">
              CONQUER.
            </span>
          </h1>
          <p className="mt-12 text-lg md:text-xl leading-relaxed text-zinc-500 max-w-3xl font-bold uppercase tracking-[0.2em]">
            Elite competitive coding arena. <span className="text-white">Real-time engagement</span>. Global rank synchronization.
          </p>
          
          <div className="flex flex-wrap justify-center gap-8 mt-16">
            <Link className="group relative inline-flex h-20 items-center justify-center overflow-hidden rounded-2xl bg-primary text-black px-12 font-black shadow-[0_0_60px_rgba(245,158,11,0.3)] transition-all hover:scale-105 active:scale-95 uppercase tracking-[0.3em] text-xs" href="/matchmaking">
              Enter the Arena
            </Link>
            <Link className="inline-flex h-20 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02] px-12 font-black text-white/40 backdrop-blur-xl transition-all hover:border-white/20 hover:text-white uppercase tracking-[0.3em] text-xs" href="/problems">
              Library Access
            </Link>
          </div>
        </div>

        {/* Global Registry Ticker */}
        <div className="w-full border-y border-white/5 bg-surface/40 backdrop-blur-3xl py-6 mb-24 overflow-hidden flex whitespace-nowrap opacity-0 animate-slideUp" style={{ animationDelay: '0.1s' }}>
          <div className="flex w-max animate-[shimmer_30s_infinite_linear]">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-20 px-10 items-center text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em]">
                <div className="flex items-center gap-4"><div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_10px_rgba(245,158,11,0.6)]"></div>10K+ Validated Profiles</div>
                <div className="flex items-center gap-4"><div className="w-1.5 h-1.5 rounded-full bg-white opacity-20"></div>1.2K Problem Sectors</div>
                <div className="flex items-center gap-4"><div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_10px_rgba(245,158,11,0.6)]"></div>Low-Latency Execution</div>
                <div className="flex items-center gap-4"><div className="w-1.5 h-1.5 rounded-full bg-white opacity-20"></div>Real-time Synchronization</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tactical Feature Cells */}
        <div className="flex flex-col gap-8 w-[90%] max-w-[1600px] mx-auto relative z-20 px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Cell 1 */}
            <div className="group relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-surface-elevated/20 p-12 backdrop-blur-3xl transition-all duration-700 hover:border-primary/30 hover:bg-surface-elevated/40 hover:-translate-y-2 opacity-0 animate-slideUp shadow-2xl" style={{ animationDelay: '0.2s' }}>
              <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-primary/5 blur-[100px] transition-all duration-1000 group-hover:bg-primary/20 group-hover:scale-150"></div>
              <div className="relative z-10 w-full space-y-8">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-xl group-hover:border-primary/40 transition-colors">⚡️</div>
                <div className="space-y-4">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Execution</h3>
                  <p className="text-4xl font-black text-white tracking-tighter italic">Instant Judging</p>
                  <p className="text-base text-zinc-500 leading-relaxed font-medium">Distributed worker nodes evaluate your logic against rigorous test suites with sub-second latency.</p>
                </div>
              </div>
            </div>

            {/* Cell 2 */}
            <div className="group relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-surface-elevated/20 p-12 backdrop-blur-3xl transition-all duration-700 hover:border-primary/30 hover:bg-surface-elevated/40 hover:-translate-y-2 opacity-0 animate-slideUp md:col-span-1 lg:col-span-2 shadow-2xl" style={{ animationDelay: '0.3s' }}>
               <div className="absolute -right-20 bottom-0 h-full w-1/2 bg-gradient-to-l from-primary/5 to-transparent blur-[80px] transition-all duration-1000 group-hover:from-primary/20"></div>
               <div className="relative z-10 flex flex-col h-full w-full justify-between">
                <div className="space-y-8">
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-xl group-hover:border-primary/40 transition-colors">🏆</div>
                  <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Evolution</h3>
                    <p className="text-4xl font-black text-white tracking-tighter italic whitespace-pre-wrap">Elite Rating System</p>
                    <p className="text-base text-zinc-500 max-w-2xl leading-relaxed font-medium">An advanced Elo-based engine calculates your progression. Every match influences your standing in the global hierarchy.</p>
                  </div>
                </div>
                
                <div className="mt-12 flex items-center gap-8 w-full">
                  <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden relative border border-white/5">
                    <div className="h-full bg-gradient-to-r from-primary via-amber-200 to-amber-600 w-[78%] rounded-full relative">
                      <div className="absolute top-0 right-0 bottom-0 left-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)] -translate-x-full animate-[shimmer_3s_infinite]"></div>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-primary tracking-[0.4em] whitespace-nowrap">GLOBAL_RANK_S1</span>
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Cells */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 opacity-0 animate-slideUp" style={{ animationDelay: '0.4s' }}>
             {[
               { icon: '📡', title: 'Live Sync', desc: 'Real-time synchronization of arena states and outcomes.' },
               { icon: '🛡️', title: 'Sandboxing', desc: 'Secure, isolated environments for code evaluation.' },
               { icon: '📊', title: 'Analytics', desc: 'Deep insights into your performance and progression.' }
             ].map((feature, idx) => (
               <div key={idx} className="group p-10 rounded-[2rem] border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all duration-500 space-y-6">
                 <div className="text-3xl opacity-20 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 transform origin-left">{feature.icon}</div>
                 <h4 className="text-2xl font-black text-white italic tracking-tight">{feature.title}</h4>
                 <p className="text-sm text-zinc-500 font-medium leading-relaxed">{feature.desc}</p>
               </div>
             ))}
          </div>

          {/* CTA Hub */}
          <div className="mt-24 mb-40 text-center opacity-0 animate-slideUp" style={{ animationDelay: '0.5s' }}>
             <div className="relative inline-block w-full">
                <div className="absolute -inset-10 bg-primary/10 blur-[100px] rounded-[5rem]"></div>
                <div className="relative rounded-[4rem] border border-white/5 bg-surface/40 px-10 py-32 backdrop-blur-3xl shadow-3xl flex flex-col items-center justify-center space-y-12">
                   <div className="space-y-4">
                      <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter italic">Command the Leaderboard</h2>
                      <p className="text-lg text-zinc-500 max-w-2xl mx-auto font-bold uppercase tracking-[0.2em]">Join the elite tier of developers.</p>
                   </div>
                   <Link className="inline-flex h-24 items-center justify-center rounded-2xl bg-primary px-20 font-black text-black shadow-[0_0_80px_rgba(245,158,11,0.4)] transition-all hover:scale-110 hover:bg-white hover:shadow-[0_0_100px_rgba(255,255,255,0.4)] uppercase tracking-[0.5em] text-sm" href="/matchmaking">
                     Initialize Access
                   </Link>
                </div>
             </div>
          </div>
          
        </div>
      </div>
    </AppShell>
  );
}
