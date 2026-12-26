// import nodemailer from "nodemailer";
// import { MailComposerAttachment } from "nodemailer/lib/mail-composer";
// import { USER_EMAIL, USER_PASS } from "../../../config.service";
// import generateOTP from "../generateOtp/generate-otp";
// import { template } from "./generateHTML";
// import { cacheService } from "../../service/cache.service";
// import {
//   getConfirmEmailBannedKey,
//   getConfirmEmailTrialsKey,
//   getEmailKey,
// } from "../../service/cache.keys";
// import { hashValue } from "../../security/hash";
// import { BadRequestException } from "../../../Middleware/exceptions";

// class MailService {
//   async sendMail({
//     to,
//     cc,
//     bcc,
//     subject,
//     html,
//     attachments,
//   }: {
//     to: string;
//     cc?: string;
//     bcc?: string;
//     subject: string;
//     html?: string;
//     attachments?: MailComposerAttachment[];
//   }) {
//     const transporter = nodemailer.createTransport({
//       service: "gmail",
//       auth: {
//         user: USER_EMAIL,
//         pass: USER_PASS,
//       },
//     });
//     try {
//       const info = await transporter.sendMail({
//         from: `"ABDALLAH MAZEN" <${USER_EMAIL}>`, // sender address
//         to,
//         cc,
//         bcc,
//         subject,
//         html,
//         attachments,
//       });

//       console.log("Message sent: %s", info.messageId);
//       // Preview URL is only available when using an Ethereal test account
//       console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
//     } catch (err) {
//       console.error("Error while sending mail:", err);
//     }
//   }

//   async sendOTP({
//     email,
//     subject,
//     firstName,
//   }: {
//     email: string;
//     subject: string;
//     firstName: string;
//   }) {
//     const otp = generateOTP();

//     await this.sendMail({
//       to: email,
//       subject,
//       html: template(otp, firstName, subject),
//     });
//     await cacheService.set({
//       key: getEmailKey(email, subject),
//       value: await hashValue(String(otp)),
//       ttl: 100,
//     });

//     if (
//       await cacheService.get({
//         key: getConfirmEmailTrialsKey(email),
//       })
//     ) {
//       await cacheService.incrBy({ key: getConfirmEmailTrialsKey(email) });
//     } else {
//       await cacheService.set({
//         key: getConfirmEmailTrialsKey(email),
//         value: 1,
//         ttl: 20 * 60,
//       });
//     }
//   }

//   async checkOTP(email: string, subject: string) {
//     const oldOTPTTL = await cacheService.ttl({
//       key: getEmailKey(email, subject),
//     });

//     if (oldOTPTTL > 0) {
//       throw new BadRequestException(
//         `Invalid Request there is already valid otp ${oldOTPTTL}s`,
//       );
//     }

//     const isBlocked = await cacheService.exist({
//       key: getConfirmEmailBannedKey(email),
//     });

//     if (isBlocked) {
//       throw new BadRequestException("please try again later");
//     }

//     const userTrials = await cacheService.exist({
//       key: getConfirmEmailBannedKey(email),
//     });

//     if (userTrials == 2) {
//       await cacheService.set({
//         key: getConfirmEmailBannedKey(email),
//         value: 0,
//         ttl: 25 * 60,
//       });
//     }
//   }
// }

// const mailService = new MailService();
// export default mailService;





import nodemailer from "nodemailer";
import { MailComposerAttachment } from "nodemailer/lib/mail-composer";
import { USER_EMAIL, USER_PASS } from "../../../config.service";
import generateOTP from "../generateOtp/generate-otp";
import { template } from "./generateHTML";
import { cacheService } from "../../service/cache.service";
import { getOtpKeys } from "../../service/cache.keys";
import { hashValue, compareValue } from "../../security/hash";
import { BadRequestException } from "../../../Middleware/exceptions";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

class MailService {
  async sendMail({
    to,
    cc,
    bcc,
    subject,
    html,
    attachments,
  }: {
    to: string;
    cc?: string;
    bcc?: string;
    subject: string;
    html?: string;
    attachments?: MailComposerAttachment[];
  }) {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: USER_EMAIL,
        pass: USER_PASS,
      },
    });

    try {
      const info = await transporter.sendMail({
        from: `"ABDALLAH MAZEN" <${USER_EMAIL}>`,
        to,
        cc,
        bcc,
        subject,
        html,
        attachments,
      });

      console.log("Message sent: %s", info.messageId);
    } catch (err) {
      console.error("Error while sending mail:", err);
      throw err;
    }
  }

  async sendOTP({
    email,
    subject,
    firstName,
  }: {
    email: string;
    subject: string;
    firstName: string;
  }) {
    const to = email.trim().toLowerCase();
    const keys = getOtpKeys(to, subject);

    // 1. محظور؟
    if (await cacheService.exist({ key: keys.banned })) {
      throw new BadRequestException("please try again later");
    }

    // 2. لازم يستنى دقيقة بين كل طلب والتاني
    const allowed = await cacheService.setIfNotExists({
      key: keys.cooldown,
      value: 1,
      ttl: 60,
    });
    if (!allowed) {
      throw new BadRequestException("wait a minute before requesting a new code");
    }

    // 3. أقصى عدد 5 مرات كل 20 دقيقة
    const trials = await cacheService.incrWithTTL({
      key: keys.trials,
      ttl: 20 * 60,
    });
    if (trials > 5) {
      await cacheService.set({ key: keys.banned, value: 1, ttl: 25 * 60 });
      throw new BadRequestException("please try again later");
    }

    // 4. خزن الكود وابعته
    const otp = generateOTP();
    await cacheService.set({
      key: keys.code,
      value: await hashValue(String(otp)),
      ttl: 5 * 60,
    });
    await cacheService.del({ key: keys.attempts });

    try {
      await this.sendMail({
        to,
        subject,
        html: template(otp, escapeHtml(firstName), subject),
      });
    } catch (err) {
      await cacheService.del({ key: keys.code });
      await cacheService.del({ key: keys.cooldown });
      throw err;
    }
  }

  async verifyOTP({
    email,
    subject,
    otp,
  }: {
    email: string;
    subject: string;
    otp: string;
  }) {
    const keys = getOtpKeys(email.trim().toLowerCase(), subject);

    // أقصى عدد 5 محاولات للكود الواحد
    const attempts = await cacheService.incrWithTTL({
      key: keys.attempts,
      ttl: 5 * 60,
    });
    if (attempts > 5) {
      await cacheService.del({ key: keys.code });
      throw new BadRequestException("too many attempts, request a new code");
    }

    const hashedOTP = await cacheService.get({ key: keys.code });
    if (!hashedOTP || !(await compareValue(otp, String(hashedOTP)))) {
      throw new BadRequestException("invalid or expired code");
    }

    // del بترجع 1 لطلب واحد بس، فالكود ميتستخدمش مرتين
    if (!(await cacheService.del({ key: keys.code }))) {
      throw new BadRequestException("invalid or expired code");
    }
  }
}

const mailService = new MailService();
export default mailService;