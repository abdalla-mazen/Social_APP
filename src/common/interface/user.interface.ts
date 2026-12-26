// import { GenderEnum, ProviderEnum, RoleEnum } from "../enums/user.enum";

// export interface IUser {
//   fName: string;
//   lName: string;
//   email: string;
//   password: string;
//   phone: string;
//   gender: GenderEnum;
//   role: RoleEnum;
//   age?: number | undefined;
//   profileImage?: string | undefined;
//   provider: ProviderEnum;
//   isConfirmed: string;
//   forgrtPasswordOtp: string;
//   confirmEmailOtp: string;
// }


import { GenderEnum, ProviderEnum, RoleEnum } from "../enums/user.enum";

export interface IUser {
  fName: string;
  lName: string;
  email: string;
  password: string;
  phone: string;
  gender: GenderEnum;
  role: RoleEnum;
  age?: number | undefined;
  profileImage?: string | undefined;
  provider: ProviderEnum;
  isConfirmed: boolean;
  forgrtPasswordOtp: string;
  _id: any
}