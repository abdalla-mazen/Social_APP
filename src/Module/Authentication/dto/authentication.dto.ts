// export interface ISignupDto {
//   username: string;
//   phone: string;
//   email: string;
//   password: string;
//   confirmPassword: string;
// }

import {z} from "zod";
import { confirmEmailSchema, forgetPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "../auth.validation";

export type SignupDto = z.infer<ReturnType<typeof registerSchema>>;
export type LoginDto = z.infer<ReturnType<typeof loginSchema>>;
export type ConfirmEmailDto = z.infer<ReturnType<typeof confirmEmailSchema>>;
export type ForgetPasswordDto = z.infer<ReturnType<typeof forgetPasswordSchema>>;
export type ResetPasswordDto = z.infer<ReturnType<typeof resetPasswordSchema>>;