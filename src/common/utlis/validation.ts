import { z } from "zod";
import mongoose from "mongoose";
import { LanguageEnum } from "../enums/user.enum";

const translateObj = {
  username: {
    ar: "لا يمكن القبول باسم مستخدم أقل من حرفين",
    en: "Minimum allowed length is 2 characters",
  },
};

const matchFields = ({
  original,
  copy,
  data,
  ctx,
  lang,
}: {
  original: string;
  copy: string;
  data: any;
  ctx: z.RefinementCtx;
  lang: LanguageEnum;
}) => {
    // Dynamic property access to compare the values of the original and copy fields in the data object
  if (data[original] !== data[copy]) {
    ctx.addIssue({
      code: "custom",
      path: [copy],
      message:
        lang === LanguageEnum.AR
          ? `تعذر تطابق كلا من ${original} و ${copy}`
          : `Failed to match between ${original} and ${copy}`,
    });
  }
};

export const generalValidationFields = {
  matchFields,

  email: (lang: LanguageEnum) =>
    z.email({
      error:
        lang === LanguageEnum.AR
          ? "البريد الإلكتروني غير صالح"
          : "Invalid email address",
    }),

  otp: (lang: LanguageEnum) =>
    z.string().regex(/^\d{6}$/, {
      error:
        lang === LanguageEnum.AR
          ? "رمز التحقق يجب أن يتكون من 6 أرقام"
          : "Invalid code",
    }),

  password: (lang: LanguageEnum) =>
    z
      .string()
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/,
        {
          error:
            lang === LanguageEnum.AR
              ? "كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم ورمز خاص و8 أحرف على الأقل"
              : "Password must contain uppercase, lowercase, number, special character and at least 8 characters",
        },
      ),

  username: (lang: LanguageEnum) =>
    z.string().min(2, {
      error:
        lang === LanguageEnum.AR
          ? translateObj.username.ar
          : translateObj.username.en,
    }),

  phone: (lang: LanguageEnum) =>
    z.e164({
      error:
        lang === LanguageEnum.AR
          ? "رقم الهاتف غير صالح"
          : "Invalid phone number",
    }),

  id: (lang: LanguageEnum) =>
    z.string().refine((data) => mongoose.Types.ObjectId.isValid(data), {
      error: lang === LanguageEnum.AR ? "معرف غير صالح" : "Invalid ID",
    }),

  file: (lang: LanguageEnum) =>
    z.strictObject({
      fieldname: z.string(),
      originalname: z.string(),
      encoding: z.string(),
      mimetype: z.string(),
      buffer: z.instanceof(Buffer),
      size: z.number(),
      path: z.string(),
    }),
};

