import { GraphQLError } from 'graphql';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { createHandler } from 'graphql-http/lib/use/express';
import { authenticate } from '../auth/token.service';
import { typeDefs } from './schema.gql';
import { resolvers } from './resolvers';

export const graphqlHandler = createHandler({
  schema: makeExecutableSchema({ typeDefs, resolvers }),
  context: async (req) => {
    try {
      return {
        userId: (await authenticate((req.raw as any).headers.authorization)).userId,
      };
    } catch {
      return {};
    }
  },
  formatError: (e: any) => {
    if (!e.originalError || e.originalError instanceof GraphQLError) return e;
    console.error(e);
    return new GraphQLError('Internal server error');
  },
});
