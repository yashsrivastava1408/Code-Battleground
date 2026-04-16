import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '../auth/ws-jwt.guard'; // I'll check if this exists or create it

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: 'matchmaking',
})
@UseGuards(WsJwtGuard)
@Injectable()
export class MatchmakingGateway {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MatchmakingGateway.name);

  // Users join their own private room based on userId to receive direct matchmaking alerts
  @SubscribeMessage('subscribe_alerts')
  handleSubscribe(@ConnectedSocket() client: Socket, @MessageBody() userId: string) {
    client.join(`user:${userId}`);
    this.logger.log(`User ${userId} subscribed to tactical matchmaking alerts.`);
  }

  emitMatchFound(userIds: string[], contestId: string) {
    userIds.forEach((userId) => {
      this.server.to(`user:${userId}`).emit('matchmaking:found', { contestId });
    });
  }
}
