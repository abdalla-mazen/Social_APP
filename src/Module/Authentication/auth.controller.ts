import { registerSchema } from "./auth.validation";
import { Request, Response, Router } from "express";
import authService from "./auth.service";
import { IResponse } from "../../common/types/interface";
import responseFormatter from "../../Middleware/response.middleware";
import { validation } from "../../Middleware/validation.middleware";
import * as validators from "./auth.validation";
import { IUser } from "../../common/interface/user.interface";
const authRouter = Router();

// authRouter.post(
//   "/signup",
//   async (req, res): Promise<IResponse<string> | void> => {
//     const result = await authService.signup(req.body);
//     return { data: result, status: 201, message: "created" };
//   },
// );



authRouter.post(
  "/signup",
  validation(validators.registerSchema),
  responseFormatter(
    async (req: Request, res: Response): Promise<IResponse<IUser> | void> => {
      console.log("Request Body:", req.body);
      const result = await authService.signup(req.body);
      return { data: result, status: 201, message: "created" };
    },
  ),
);
authRouter.patch(
  "/confirm-email",
  validation(validators.confirmEmailSchema),
  responseFormatter(
    async (req: Request, res: Response): Promise<IResponse<any>> => {
      console.log("Request Body:", req.body);
      const result = await authService.confirmEmail(req.body);
      return { data: result, status: 200 };
    },
  ),
);

authRouter.post(
  "/signin",
  validation(validators.loginSchema),
  responseFormatter(
    async (req: Request, res: Response): Promise<IResponse<any>> => {
      console.log("Request Body:", req.body);
      const result = await authService.signin(req.body);
      return { data: result, status: 201, message: "created" };
    },
  ),
);




authRouter.patch(
  "/forget",
  validation(validators.forgetPasswordSchema),
  responseFormatter(
    async (req: Request, res: Response): Promise<IResponse<any>> => {
      console.log("Request Body:", req.body);
      const result = await authService.forget(req.body);
      return { data: result, status: 200 };
    },
  ),
);

authRouter.patch(
  "/reset-password",
  validation(validators.resetPasswordSchema),
  responseFormatter(
    async (req: Request, res: Response): Promise<IResponse<any>> => {
      console.log("Request Body:", req.body);
      const result = await authService.resetPassword(req.body);
      return { data: result, status: 200 };
    },
  ),
);
export default authRouter;
