// import { SignupDto } from "./dto/authentication.dto";
// import { IUser } from "../../common/interface/user.interface";
// import { HUser } from "../../DB/model/user.model";
// import { BadRequestException, ConflictException } from "../../Middleware/exceptions";
// import { UserRepository } from "../../common/repository/user.repository";
// import { cacheService, CacheService } from "../../common/service/cache.service";
// import { hashValue } from "../../common/security/hash";
// import { Encrypt } from "../../common/security/encrypt";
// import { emailEvent } from "../../common/utlis/email/email.events";
// import generateOTP from "../../common/utlis/generateOtp/generate-otp";
// import { emailSubjectEnum } from "../../common/enums/emailSubject.enum";

// class AuthService {
//   private userRepository: UserRepository;
//   private cacheService: CacheService;
//   constructor() {
//     this.userRepository = new UserRepository();
//     this.cacheService = cacheService;
//   }

// // async sendEmailOtp({email , subject , expiresIn =120 , maxTrails = 3 ,  blockInSecond=300}:{email :string , subject : emailSubjectEnum , expiresIn?:number, maxTrails?:number , blockInSecond?:number }){
// //   const existOtpTTl= await this.cacheService.ttl({key :UserEmailKey({email , subject})})
// //   if(existOtpTTl > 0){
// // throw new ConflictException(`sorry we cannot create new otp until existing one become expired please try again later`)
// //   }

// //   const oldTrails = await this.cacheService.get({key: UserEmailTrialsKey({email,subject})}) ?? 0
// //   if(oldTrails >= maxTrails){
// //     throw new BadRequestException("Max otp trails reached  ")
// //   }
// //   const code = generateOTP()
// //   await this.cacheService.set({
// //     key:UserEmailKey({email , subject}),
// //     ttl:expiresIn,
// //     value :await hashValue(code.toString())
// //   })

// //   const currentTrails = await this.cacheService.incrBy({key: UserEmailTrialsKey({email,subject})})
// //   if (currentTrails == maxTrails) {
// //     await this.cacheService.expire({key:UserEmailTrialsKey({email, subject}), ttl:blockInSecond})
// //   }

// //   emailEvent.emit("sendEmail",{
// //     recipients: {to :email},
// //     subject,
// //     data :{code}
// //   })
// // }

//   async signup(data: SignupDto["body"]): Promise<IUser> {
//     const {
//       confirmPassword,
//       email,
//       fName,
//       lName,
//       gender,
//       password,
//       phone,
//       age,
//       profileImage,
//     } = data;
//     const userExists = await this.userRepository.findOne({
//       filter: { email: email },
//     });
//     if (userExists) {
//       throw new ConflictException("User already exists");
//     }

//     const otp = generateOTP();
//     const hashedOtp = await hashValue(otp.toString());

//     const newUser: HUser = await this.userRepository.createOne({
//       data: {
//         fName,
//         lName,
//         email,
//         password: await hashValue(password),
//         phone: await Encrypt(phone),
//         gender,
//         age,
//         profileImage,
//       },
//     });

//     emailEvent.emit("confirmEmail", {
//       to: newUser.email,
//       code: otp,
//       firstName: newUser.fName,
//     });

//     return newUser.toJSON();
//   }
// }

// // singleton pattern
// const authService = new AuthService();
// export default authService;
import {
  ConfirmEmailDto,
  ForgetPasswordDto,
  LoginDto,
  ResetPasswordDto,
  SignupDto,
} from "./dto/authentication.dto";
import { IUser } from "../../common/interface/user.interface";
import { HUser } from "../../DB/model/user.model";
import {
  BadRequestException,
  ConflictException,
  TooManyRequestsException,
  UnauthorizedException,
} from "../../Middleware/exceptions";
import userRepository, {
  UserRepository,
} from "../../common/repository/user.repository";
import { compareValue, hashValue } from "../../common/security/hash";
import { Decrypt, Encrypt } from "../../common/security/encrypt";
import { emailSubjectEnum } from "../../common/enums/emailSubject.enum";
import mailService from "../../common/utlis/email/email.service";
import tokenService, {
  TokenService,
} from "../../common/security/token.service";
import { ProviderEnum } from "../../common/enums/user.enum";
import generateOTP from "../../common/utlis/generateOtp/generate-otp";
import { emailEvent } from "../../common/utlis/email/email.events";
import { cacheService } from "../../common/service/cache.service";
import { OTP_CONFIG } from "../../common/utlis/generateOtp/otp.config";
import { REQUEST_OTP_SCRIPT } from "../../common/utlis/generateOtp/otp.scripts";
import { getOtpKeys } from "../../common/service/cache.keys";
import { OAuth2Client } from "google-auth-library";
import { CLIENT_ID } from "../../config.service";

class AuthService {
  private userRepository: UserRepository;
  private tokenService: TokenService;
  private client: OAuth2Client;
  constructor() {
    this.userRepository = userRepository;
    this.tokenService = tokenService;
    this.client = new OAuth2Client();
  }

  async signup(data: SignupDto["body"]): Promise<IUser> {
    const { email, fName, lName, gender, password, phone, age, profileImage } =
      data;

    const userExists = await this.userRepository.findOne({ filter: { email } });
    if (userExists) {
      throw new ConflictException("User already exists");
    }

    const newUser: HUser = await this.userRepository.createOne({
      data: {
        fName,
        lName,
        email,
        password: await hashValue(password),
        phone: await Encrypt(phone),
        gender,
        age,
        profileImage,
      },
    });

    await mailService.sendOTP({
      email: newUser.email,
      subject: emailSubjectEnum.confirmEmail,
      firstName: newUser.fName,
    });

    return newUser.toJSON();
  }

  async confirmEmail({ email, otp }: ConfirmEmailDto["body"]) {
    const user = await this.userRepository.findOne({ filter: { email } });
    if (!user || user.isConfirmed) {
      throw new BadRequestException("invalid request");
    }

    await mailService.verifyOTP({
      email,
      subject: emailSubjectEnum.confirmEmail,
      otp,
    });

    user.isConfirmed = true;
    await user.save();
  }

  //  NOOOOOOOOOOOOOO ======================
  async resendConfirmEmail({ email }: { email: string }) {
    const user = await this.userRepository.findOne({ filter: { email } });
    if (!user || user.isConfirmed) {
      throw new BadRequestException("invalid request");
    }

    await mailService.sendOTP({
      email,
      subject: emailSubjectEnum.confirmEmail,
      firstName: user.fName,
    });
  }
  // ==============================================

  async signin(data: LoginDto["body"]) {
    const user = await this.userRepository.findOne({
      filter: { email: data.email },
    });
    console.log("user", user);
    if (!user) {
      throw new UnauthorizedException("Invalid Email or Password");
    }

    const isMatch = await compareValue(data.password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException("Invalid Email or Password");
    }
    user.phone = Decrypt(user.phone) as unknown as string;
    const { password, ...userData } = user.toObject();
    const tokens = await this.tokenService.createLoginCredentials({ user });
    return tokens;
  }

  // forget password
  // async forget(data: ForgetPasswordDto["body"]) {
  //   const { email } = data;
  //   const user = await this.userRepository.findOne({
  //     filter: {
  //       email,
  //       isConfirmed: { $exists: true },
  //       provider: ProviderEnum.SYSTEM,
  //     },
  //   });
  //   if (!user) {
  //     throw new BadRequestException("invalid user");
  //   }
  //   const otp = generateOTP();
  //   const hashedOtp = await hashValue(otp.toString());
  //   await this.userRepository.updateOne({
  //     filter: {
  //       email,
  //       isConfirmed: { $exists: true },
  //       provider: ProviderEnum.SYSTEM,
  //     },
  //     update: {
  //       forgrtPasswordOtp: hashedOtp,
  //     },
  //   });
  //   emailEvent.emit("forgetPassword", {
  //     to: user.email,
  //     code: otp,
  //     firstName: user.fName,
  //   });
  //   return {
  //     message: "Password reset OTP sent successfully",
  //   };
  // }

  async forget(data: ForgetPasswordDto["body"]) {
    const email = data.email.trim().toLowerCase();

    // 1. Generate Redis Keys
    const keys = getOtpKeys(email, "forgetPassword");

    // 2. Check Rate Limit using Lua Script
    const result = (await cacheService.eval({
      script: REQUEST_OTP_SCRIPT,
      keys: [keys.banned, keys.cooldown, keys.trials],
      args: [
        OTP_CONFIG.MAX_TRIALS,
        OTP_CONFIG.BAN_DURATION,
        OTP_CONFIG.BAN_DURATION,
        OTP_CONFIG.COOLDOWN,
      ],
    })) as number[];

    const [status, value] = result;

    // 3. Handle Rate Limit Response
    if (status === 0) {
      throw new TooManyRequestsException(`Try again after ${value} seconds`);
    }

    if (status === 1) {
      throw new TooManyRequestsException(`Please wait ${value} seconds`);
    }

    if (status === 2) {
      throw new TooManyRequestsException(
        "Too many requests. Try again after 10 minutes",
      );
    }

    // 4. Find User
    const user = await this.userRepository.findOne({
      filter: {
        email,
        isConfirmed: true,
        provider: ProviderEnum.SYSTEM,
      },
    });

    const response = {
      message: "If this email is registered, you will receive an OTP shortly",
    };

    if (!user) return response;

    // 5. Generate OTP
    const otp = generateOTP();

    const hashedOtp = await hashValue(otp.toString());

    // 6. Save OTP in Redis
    await cacheService.set({
      key: keys.code,
      value: hashedOtp,
      ttl: OTP_CONFIG.OTP_TTL,
    });

    // 7. Reset Old Attempts
    await cacheService.del({
      key: keys.attempts,
    });

    // 8. Send Email
    emailEvent.emit("forgetPassword", {
      to: user.email,
      code: otp,
      firstName: user.fName,
    });

    return response;
  }

  // reset password
  async resetPassword(data: ResetPasswordDto["body"]) {
    const { email, otp, password } = data;
    const user = await this.userRepository.findOne({
      filter: {
        email,
        isConfirmed: { $exists: true },
        provider: ProviderEnum.SYSTEM,
      },
    });
    if (!user) {
      throw new BadRequestException("invalid user");
    }
    const verifiyOtp = await compareValue(otp, user.forgrtPasswordOtp);
    if (!verifiyOtp) {
      throw new BadRequestException("invalid otp");
    }
    const hashedPassword = await hashValue(password);
    const updatedUser = await this.userRepository.updateOne({
      filter: {
        email,
        isConfirmed: { $exists: true },
        provider: ProviderEnum.SYSTEM,
      },
      update: {
        $set: {
          password: hashedPassword,
        },
        $unset: {
          forgrtPasswordOtp: 1,
        },
      },
    });
    return updatedUser;
  }

  // verify google account
  async verifyGoogleAccount({ idToken }: any) {
    const ticket = await this.client.verifyIdToken({
      idToken,
      audience: CLIENT_ID,
    });
    const payload = ticket.getPayload();

    return payload;
  }

  // login with gmail
  // async loginWithGmail(idToken: string) {
  //   const { email, picture, given_name, family_name, email_verified } =
  //     (await this.verifyGoogleAccount({ idToken }))!;

  //   if (!email_verified || !email) {
  //     throw new BadRequestException("Email not verified");
  //   }

  //   const user = await this.userRepository.findOne({ filter: { email } });

  //   if (user) {
  //     if (user.provider === ProviderEnum.GMAIL) {
  //       const tokens = await this.tokenService.createLoginCredentials({ user });
  //       return { message: "Done", data: { tokens } };
  //     }
  //   } else {
  //     const newUser = await this.userRepository.createOne({
  //       data: {
  //         fName: given_name,
  //         lName: family_name,
  //         email,
  //         profileImage: picture,
  //         provider: ProviderEnum.GMAIL,
  //       },
  //     });
  //     const tokens = await this.tokenService.createLoginCredentials({
  //       user: newUser,
  //     });

  //     return { message: "Done", statusCode: 201, data: { tokens } };
  //   }
  // }

  // login with gmail
  async loginWithGmail(idToken: string) {
    const { email, picture, given_name, family_name, email_verified } =
      (await this.verifyGoogleAccount({ idToken }))!;

    if (!email_verified || !email) {
      throw new BadRequestException("Email not verified");
    }

    const user = await this.userRepository.findOne({ filter: { email } });

    if (user) {
      if (user.provider !== ProviderEnum.GMAIL) {
        throw new ConflictException(
          "This email is already registered using another provider",
        );
      }

      const tokens = await this.tokenService.createLoginCredentials({ user });

      return { message: "Done", data: { tokens } };
    }

    const newUser = await this.userRepository.createOne({
      data: {
        fName: given_name,
        lName: family_name,
        email,
        profileImage: picture,
        provider: ProviderEnum.GMAIL,
      },
    });

    const tokens = await this.tokenService.createLoginCredentials({
      user: newUser,
    });

    return { message: "Done", statusCode: 201, data: { tokens } };
  }
}

// singleton pattern
const authService = new AuthService();
export default authService;
