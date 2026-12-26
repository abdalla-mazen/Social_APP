import { z, ZodType } from "zod";
import { BadRequestException } from "./exceptions";
import type { NextFunction, Request, Response } from "express";
import { LanguageEnum } from "../common/enums/user.enum";

type ValidationSchema = (lang:LanguageEnum) => ZodType;
// export const validation = (schema: ValidationSchema) => {
//   const requestSchema = z.object(schema(LanguageEnum.EN));

//   return async (req:Request, res:Response, next:NextFunction) => {
//     console.log("VALIDATION RUNNING");
//     console.log("BODY RECEIVED:", JSON.stringify(req.body));
// console.log("SCHEMA SOURCE:", schema.toString().slice(0, 300));
// // const results = await schema(LanguageEnum.EN).safeParseAsync({
// //       body: req.body,
// //       params: req.params,});
//     const results = await requestSchema.safeParseAsync({
//       body: req.body,
//       params: req.params,
//       query: req.query,
//       headers: req.headers,

//     });
// console.log("SUCCESS?", results.success);
//     // if (!results.success) {
//     //   throw new BadRequestException("Validation failed", results.error.issues);
//     // }

//     if (!results.success) {
//   return next(new BadRequestException("Validation failed", results.error.issues));
// }
    
//     req.validate = results.data;
//     return next();
//   };
// };


export const validation = (schema: ValidationSchema) => {
  const requestSchema = schema(LanguageEnum.EN);

  return async (req: Request, res: Response, next: NextFunction) => {
    const results = await requestSchema.safeParseAsync({
      body: req.body,
      params: req.params,
      query: req.query,
      headers: req.headers,
    });

    if (!results.success) {
      return next(
        new BadRequestException("Validation failed", results.error.issues)
      );
    }

    req.validate = results.data;
    return next();
  };
};