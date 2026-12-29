import { AppError } from '../../common/exceptions/app.error';
import { content } from '../../common/validation/validation';
import { messageRepo } from '../../DB/repository/message.repository';
import { assertAccess } from '../user/user.helpers';

export const messageService = {
  async send(me: string, to: string, content: string) {
    if (me === to) throw new AppError('You cannot message yourself');
    await assertAccess(me, to);
    return messageRepo.create({ sender: me, receiver: to, content });
  },
  history: (me: string, other: string, page: number) =>
    messageRepo.find(
      {
        $or: [
          { sender: me, receiver: other },
          { sender: other, receiver: me },
        ],
      },
      page,
    ),
};
