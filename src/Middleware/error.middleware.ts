import type { NextFunction, Request, Response } from "express";
import ApplicationError from "../common/types/error.type";

function globalErrorMiddleware(
  err: ApplicationError,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  console.log({ err });
  res
    .status(err.statusCode || 500)
    .json({ errorMsg: err.message, stack: err.stack, err, extra: err.cause });
}

export default globalErrorMiddleware;