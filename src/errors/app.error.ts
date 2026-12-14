export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class InternalServerError extends AppError {
  constructor(message = "Something went wrong") {
    super(message, 500);
  }
}
