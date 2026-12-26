import EventEmitter from "node:events";
import sendEmail from "./nodemailer.email.js";
import { template } from "./generateHTML.js";
import { emailSubjectEnum } from "../../enums/emailSubject.enum.js";

export const emailEvent = new EventEmitter();

emailEvent.on("confirmEmail", async (data : { to: string; code: string | number; firstName: string }) : Promise<void> => {
  await sendEmail({
    to: data.to,
    subject: emailSubjectEnum.confirmEmail,
    html: template(data.code, data.firstName, emailSubjectEnum.confirmEmail),
  }).catch((err) => {
    console.log("Error while sending mail:", err);
  });
});

emailEvent.on("forgetPassword", async (data : { to: string; code: string; firstName: string }) : Promise<void> => {
  await sendEmail({
    to: data.to,
    subject: emailSubjectEnum.resetPassword,
    html: template(data.code, data.firstName, emailSubjectEnum.resetPassword),
  }).catch((err) => {
    console.log("Error while sending mail:", err);
  });
});
