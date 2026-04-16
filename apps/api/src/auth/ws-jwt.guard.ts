import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

@Injectable()
export class WsJwtGuard implements CanActivate {
  private readonly logger = new Logger(WsJwtGuard.name);

  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient<Socket>();
      const authToken = client.handshake.auth?.token || client.handshake.headers?.authorization;

      if (!authToken) {
        throw new WsException('Unauthorized: Missing tactical token.');
      }

      // Handle 'Bearer <token>' format
      const token = authToken.split(' ')[1] || authToken;
      const payload = await this.jwtService.verifyAsync(token);

      // Attach user data to client for future use in handlers
      client.data.user = payload;
      
      return true;
    } catch (err) {
      this.logger.error(`Tactical uplink handshake failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
      throw new WsException('Unauthorized: Handshake validation failed.');
    }
  }
}
