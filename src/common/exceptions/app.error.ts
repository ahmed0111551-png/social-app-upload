import { GraphQLError } from 'graphql';

export class AppError extends GraphQLError {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message, { extensions: { status } });
  }
}
