import { User } from '../../DB/models/user.model';
import { Post } from '../../DB/models/post.model';
import { Comment } from '../../DB/models/comment.model';
import { Message } from '../../DB/models/message.model';

export const typeDefs = `
  type User { id: ID! firstName: String lastName: String bio: String isPrivate: Boolean followersCount: Int followingCount: Int }
  type Author { id: ID! firstName: String lastName: String }
  type Post { id: ID! content: String! createdAt: String! author: Author! comments(page: Int): [Comment!]! }
  type Comment { id: ID! content: String! createdAt: String! author: Author! }
  type Message { id: ID! content: String! createdAt: String! senderId: ID! receiverId: ID! }
  input ProfileInput { firstName: String lastName: String bio: String isPrivate: Boolean }
  "All operations need: Authorization: Bearer <accessToken>. Errors carry extensions.status"
  type Query { me: User! profile(id: ID!): User! feed(page: Int): [Post!]! post(id: ID!): Post! messages(userId: ID!, page: Int): [Message!]! }
  type Mutation {
    updateProfile(input: ProfileInput!): User!
    createPost(content: String!): Post!
    updatePost(id: ID!, content: String!): Post!
    deletePost(id: ID!): Boolean!
    createComment(postId: ID!, content: String!): Comment!
    follow(userId: ID!): String!
  }`;
