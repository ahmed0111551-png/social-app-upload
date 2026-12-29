import express from 'express';
import { createServer } from 'http';
import { env } from './config/env';
import { connectDB } from './DB/connection';
import { errorHandler } from './middleware/error.middleware';
import { authController } from './modules/auth/auth.controller';
import { userController } from './modules/user/user.controller';
import { postController } from './modules/post/post.controller';
import { commentController } from './modules/comment/comment.controller';
import { graphqlHandler } from './modules/graphql/graphql.handler';
import { initSocket } from './modules/chat/chat.gateway';

export async function bootstrap() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.all('/graphql', graphqlHandler);
  app.use('/auth', authController);
  app.use('/users', userController);
  app.use('/posts', postController);
  app.use('/comments', commentController);
  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });
  app.use(errorHandler);

  const server = createServer(app);
  initSocket(server);
  await connectDB();
  server.listen(env.PORT || 3000, () => console.log(`Running on ${env.PORT || 3000}`));
}
