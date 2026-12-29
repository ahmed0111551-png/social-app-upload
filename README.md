# Social App

    npm install
    cp .env.example .env    # then edit it (MongoDB must be running)
    npm run dev

Protected requests: `Authorization: Bearer <accessToken>`

## Structure
    src/config  src/common  src/middleware
    src/DB/models  src/DB/repository
    src/modules/{auth,user,post,comment,chat,graphql}

## REST
- POST /auth/register {firstName,lastName,email,password}
- POST /auth/verify-email {email,otp} | /auth/resend-otp {email}
- POST /auth/login {email,password} | /auth/refresh {refreshToken} | /auth/logout
- POST /auth/forgot-password {email} | /auth/reset-password {email,otp,password}
- POST /auth/google {idToken}
- GET, PATCH /users/me {firstName,lastName,bio,isPrivate}
- GET /users/search?q= | /users/suggestions | /users/:id
- POST, DELETE /users/:id/follow
- POST (accept), DELETE (reject) /users/requests/:id
- POST, GET /posts {content}
- GET, PATCH, DELETE /posts/:id
- POST, GET /posts/:id/comments {content}
- GET, PATCH, DELETE /comments/:id

## GraphQL (POST /graphql)
    { feed { id content author { firstName } comments { content } } }

## Socket.io
    const socket = io('http://localhost:3000', { auth: { token: accessToken } });
    socket.emit('send_message', { receiverId, content: 'hi' }, console.log);
    socket.emit('typing', { receiverId, isTyping: true });
Listen: new_message, user_typing, user_online, user_offline, error_message.
Reconnect with a fresh token after the access token expires.
