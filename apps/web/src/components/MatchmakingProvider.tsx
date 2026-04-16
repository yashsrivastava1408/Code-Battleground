'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/lib/auth-store';
import { MatchFoundOverlay } from './MatchFoundOverlay';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface MatchmakingContextType {
  socket: Socket | null;
}

const MatchmakingContext = createContext<MatchmakingContextType>({ socket: null });

export function MatchmakingProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuthStore();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [matchData, setMatchData] = useState<{ contestId: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const s = io(`${SOCKET_URL}/matchmaking`, {
      transports: ['websocket'],
    });

    s.on('connect', () => {
      s.emit('subscribe_alerts', user.id);
    });

    s.on('matchmaking:found', (data: { contestId: string }) => {
      setMatchData(data);
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [user]);

  function handleAccept() {
    if (matchData) {
      const id = matchData.contestId;
      setMatchData(null);
      router.push(`/contests/${id}`);
    }
  }

  return (
    <MatchmakingContext.Provider value={{ socket }}>
      {children}
      {matchData && (
        <MatchFoundOverlay 
          contestId={matchData.contestId} 
          onAccept={handleAccept} 
          onDecline={() => setMatchData(null)} 
        />
      )}
    </MatchmakingContext.Provider>
  );
}

export const useMatchmaking = () => useContext(MatchmakingContext);
