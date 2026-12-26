import { z } from "zod";
import { generalValidationFields } from "../../common/utlis/validation";
import {
  GenderEnum,
  LanguageEnum,
  ProviderEnum,
} from "../../common/enums/user.enum";

// // register schema
// export const registerSchema = (lang: LanguageEnum) => {
//   return
//   body: z
//     .strictObject({
//       fName: generalValidationFields.username(lang),
//       lName: generalValidationFields.username(lang),
//       email: generalValidationFields.email(lang),
//       password: generalValidationFields.password,
//       confirmPassword: z.string({ error: "Confirm password is required" }),
//       age: generalValidationFields.age,
//       phone: generalValidationFields.phone.optional(),
//       role: generalValidationFields.role.optional(),
//       DOB: generalValidationFields.DOB.optional(),
//       gender :z.enum(GenderEnum),
//        profileImage: z.string().optional(),
//       provider: z.enum(ProviderEnum)
//     })
//     .refine((data) => data.password === data.confirmPassword, {
//       error: "Password not match",
//       path: ["confirmPassword"],
//     }),
// };

// // login schema
// export const loginSchema = (lang: LanguageEnum) => {
//   body: z.strictObject({
//     email: generalValidationFields.email(lang),
//     password: generalValidationFields.password(lang),
//   }),
// };

// // confirm email schema
// export const confirmEmailSchema = (lang: LanguageEnum) => {
//   body: z.strictObject({
//     email: generalValidationFields.email(lang) ,
//     otp: z.string({ error: "OTP is required" }),
//   }),
// };

// // forget password schema
// export const forgetPasswordSchema = (lang: LanguageEnum) => {
//   body: z.strictObject({
//     email: generalValidationFields.email(lang),
//   }),
// };

// // reset password schema
// export const resetPasswordSchema = (lang: LanguageEnum) => {
//   body: z.strictObject({
//     email: generalValidationFields.email(lang),
//     password: generalValidationFields.password(lang),
//     otp: z.string({ error: "OTP is required" }),
//   }),
// };

const loginBodySchema = (lang: LanguageEnum) => {
  return z.strictObject({
    email: generalValidationFields.email(lang),
    password: generalValidationFields.password(lang),
  });
};

export const loginSchema = (lang: LanguageEnum) => {
  return z.object({
    body: loginBodySchema(lang),
  });
};

export const registerSchema = (lang: LanguageEnum) => {
  return z.object({
    body: loginBodySchema(lang)
      .extend({
        fName: generalValidationFields.username(lang),
        lName: generalValidationFields.username(lang),
        confirmPassword: generalValidationFields.password(lang),
        age: z.number().optional(),
        gender: z.enum(GenderEnum),
        phone: generalValidationFields.phone(lang),
        profileImage: z.string().optional(),
      })
      .superRefine((data, ctx) => {
        generalValidationFields.matchFields({
          original: "password",
          copy: "confirmPassword",
          data,
          ctx,
          lang,
        });
      }),
  });
};

// confirm email schema

// confirm email schema
export const confirmEmailSchema = (lang: LanguageEnum) => {
  return z.object({
    body: z.strictObject({
      email: generalValidationFields.email(lang),
      otp: generalValidationFields.otp(lang),
    }),
  });
};

// forget password schema
export const forgetPasswordSchema = (lang: LanguageEnum) => {
  return z.object({
    body: z.strictObject({
      email: generalValidationFields.email(lang),
    }),
  });
};
// forget password schema
export const resetPasswordSchema = (lang: LanguageEnum) => {
  return z.object({
    body: loginBodySchema(lang).extend({
      otp: generalValidationFields.otp(lang),
    }),
  });
};

// export const confirmEmailSchema = (lang: LanguageEnum) => {
//   body: z.strictObject({
//     email: generalValidationFields.email(lang) ,
//     otp: z.string({ error: "OTP is required" }),
//   }),
// };

const schema = registerSchema(LanguageEnum.EN);
