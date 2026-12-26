import type { NextFunction, Request, Response } from "express";
import { NotFoundException } from "./exceptions";

function NotFoundMiddleware(req:Request,res:Response,next:NextFunction){
throw new NotFoundException(`Invalid Url ${req.originalUrl} or Method ${req.method}`);
}

export default NotFoundMiddleware;