import ApplicationErrorException from "../common/types/error.type";

export class BadRequestException extends ApplicationErrorException {
  constructor(message: string = "Bad Request", cause?: unknown) {
    super(message, 400, cause);
  }
}

export class NotFoundException extends ApplicationErrorException {
  constructor(message: string = "Not Found", cause?: unknown) {
    super(message, 404, cause);
  }
}

export class UnauthorizedException extends ApplicationErrorException {
  constructor(message: string = "Unauthorized", cause?: unknown) {
    super(message, 401, cause);
  }
}

export class ConflictException extends ApplicationErrorException {
  constructor(message: string = "Conflict", cause?: unknown) {
    super(message, 409, cause);
  }
}

export class ForbiddenException extends ApplicationErrorException {
  constructor(message: string = "Forbidden", cause?: unknown) {
    super(message, 403, cause);
  }
}

export class TooManyRequestsException extends ApplicationErrorException {
  constructor(message: string = "Too Many Requests", cause?: unknown) {
    super(message, 429, cause);
  }
}