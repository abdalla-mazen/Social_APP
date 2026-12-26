export function getEmailBaseKey(email: string) {
  return `User::${email}`;
}

export const getEmailKey = (email: string, subject: string) : string => {
  return `otp:${email}:${subject}`;
};

export function getConfirmEmailKey(email: string) {
  return `${getEmailBaseKey(email)}::Confirm Email`;
}

export function getConfirmEmailTrialsKey(email: string) {
  return `${getEmailBaseKey(email)}::Confirm Email::Trials`;
}

export function getConfirmEmailBannedKey(email: string) {
  return `${getEmailBaseKey(email)}::Confirm Email::Banned`;
}

export function getBaseUserRevokeTokenKey(userId: string) {
  return `User::${userId}::RevokeToken`;
}

export function getUserRevokeTokenKey({
  userId,
  jti,
}: {
  userId: string;
  jti: string;
}) {
  return `${getBaseUserRevokeTokenKey(userId)}::${jti}`;
}


export const getOtpKeys = (
  email: string,
  subject: string,
) => {
  const base = `otp:${email}:${subject}`;

  return {
    code: `${base}:code`,
    cooldown: `${base}:cooldown`,
    trials: `${base}:trials`,
    banned: `${base}:banned`,
    attempts: `${base}:attempts`,
    resetLock: `${base}:reset-lock`,
  };

};