import {
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { LeaderboardService } from './leaderboard.service';

@WebSocketGateway({
  cors: {
    origin: process.env.WEB_APP_URL ?? 'http://localhost:3000',
    credentials: true,
  },
})
export class LeaderboardGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly leaderboard: LeaderboardService) {}

  @SubscribeMessage('contest:join')
  async joinContest(client: Socket, @MessageBody() body: { contestId: string }) {
    await client.join(`contest:${body.contestId}`);
    const entries = await this.leaderboard.getContestLeaderboard(body.contestId);
    client.emit('leaderboard:updated', entries);
  }

  emitLeaderboard(contestId: string, entries: unknown) {
    this.server.to(`contest:${contestId}`).emit('leaderboard:updated', entries);
  }

  emitSubmissionUpdated(contestId: string, submission: unknown) {
    this.server.to(`contest:${contestId}`).emit('submission:updated', submission);
  }

  emitWinnerFound(contestId: string, winner: { id: string; username: string }, expiresAt: Date) {
    this.server.to(`contest:${contestId}`).emit('match:winner-found', {
      contestId,
      winner,
      expiresAt: expiresAt.toISOString(),
    });
  }

  emitContestEnded(contestId: string) {
    this.server.to(`contest:${contestId}`).emit('contest:ended', { contestId });
  }
}
