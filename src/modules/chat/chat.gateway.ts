import { Server } from 'socket.io';
import { Server as Http } from 'http';
import { AppError } from '../../common/exceptions/app.error';
import { parse } from '../../common/validation/validation';
import { id } from '../../common/validation/validation';
import { content } from '../../common/validation/validation';
import { messageSchema } from './chat.validation';
import { userRepo } from '../../DB/repository/user.repository';
import { authenticate } from '../auth/token.service';
import { assertAccess } from '../user/user.helpers';
import { messageService } from './message.service';

export function initSocket(server: Http) {
  const io = new Server(server, { cors: { origin: '*' } });
  io.use(async (socket, next) => {
    try {
      socket.data.userId = (await authenticate(socket.handshake.auth.token)).userId;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  // presence goes to followers only; io.to([]) would broadcast to everyone, so guard it
  async function presence(userId: string, event: string) {
    const u = await userRepo.findById(userId);
    const rooms = u?.followers.map((f: any) => `user:${f}`) ?? [];
    if (rooms.length) io.to(rooms).emit(event, { userId });
  }

  io.on('connection', (socket) => {
    const me: string = socket.data.userId;
    const room = `user:${me}`;
    const first = !io.sockets.adapter.rooms.has(room);
    socket.join(room);

    const on = (event: string, fn: (data: any) => Promise<any>) =>
      socket.on(event, async (data, ack) => {
        try {
          await authenticate(socket.handshake.auth.token); // revoked or expired?
          const result = await fn(data);
          if (typeof ack === 'function') ack({ ok: true, data: result });
        } catch (e) {
          const error = e instanceof AppError ? e.message : 'Server error';
          if (typeof ack === 'function') ack({ ok: false, error });
          else socket.emit('error_message', { error });
        }
      });

    on('send_message', async (data) => {
      const { receiverId, content } = parse(messageSchema, data);
      const m = await messageService.send(me, receiverId, content);
      const msg = {
        id: String(m._id),
        senderId: me,
        receiverId,
        content,
        createdAt: m.get('createdAt'),
      };
      io.to(`user:${receiverId}`).emit('new_message', msg);
      socket.to(room).emit('new_message', msg); // sender's other tabs
      return msg;
    });
    on('typing', async (data) => {
      const to = parse(id, data?.receiverId);
      await assertAccess(me, to);
      io.to(`user:${to}`).emit('user_typing', {
        userId: me,
        isTyping: data.isTyping !== false,
      });
    });

    if (first) presence(me, 'user_online').catch(console.error);
    socket.on('disconnect', () => {
      if (!io.sockets.adapter.rooms.has(room))
        presence(me, 'user_offline').catch(console.error);
    });
  });
}
