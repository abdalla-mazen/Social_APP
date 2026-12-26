// import mongoose, { HydratedDocument } from "mongoose";

// import { IUser } from "../../common/interface/user.interface";
// import {
//   GenderEnum,
//   ProviderEnum,
//   RoleEnum,
// } from "../../common/enums/user.enum";

// const userSchema = new mongoose.Schema<IUser>(
//   {
//     fName: {
//       type: String,
//       required: true,
//       trim: true,
//       minLength: 3,
//       maxLength: 20,
//     },
//     lName: {
//       type: String,
//       required: true,
//       trim: true,
//       minLength: 3,
//       maxLength: 20,
//     },
//     email: {
//       type: String,
//       trim: true,
//       unique: true,
//       lowercase: true,
//       required: function (): boolean {
//         return this.provider === ProviderEnum.SYSTEM;
//       },
//     },
//     password: {
//       type: String,
//       required: true,
//       trim: true,
//       minLegth: 3,
//     },
//     age: {
//       type: String,
//       required: true,
//     },
//     phone: {
//       type: String,
//       required: true,
//     },
//     gender: {
//       type: Number,
//       enum: GenderEnum,
//       default: GenderEnum.MALE,
//     },
//     role: {
//       type: Number,
//       enum: RoleEnum,
//       default: RoleEnum.USER,
//     },
//     profileImage: {
//       type: String,
//       default: null,
//     },
//     provider: {
//       type: String,
//       enum:ProviderEnum,
//       default: ProviderEnum.SYSTEM,
//     },
//     isConfirmed: Date,
//     forgrtPasswordOtp: String,
//     confirmEmailOtp: String,
//   },
//   {
//     timestamps: true,
//     strict: true,
//     strictQuery: true,
//     toJSON: { virtuals: true },
//     toObject: { virtuals: true },
//   },
// );

// const userModel =
//   mongoose.models.User || mongoose.model<IUser>("User", userSchema);
// export default userModel;
// export type HUser = HydratedDocument<IUser>;

import mongoose, { HydratedDocument } from "mongoose";

import { IUser } from "../../common/interface/user.interface";
import {
  GenderEnum,
  ProviderEnum,
  RoleEnum,
} from "../../common/enums/user.enum";

const userSchema = new mongoose.Schema<IUser>(
  {
    fName: {
      type: String,
      required: true,
      trim: true,
      minLength: 3,
      maxLength: 20,
    },
    lName: {
      type: String,
      required: true,
      trim: true,
      minLength: 3,
      maxLength: 20,
    },
    email: {
      type: String,
      trim: true,
      unique: true,
      lowercase: true,
      required: function (): boolean {
        return this.provider === ProviderEnum.SYSTEM;
      },
    },
    password: {
      type: String,
      required: true,
      trim: true,
      minLength: 3,
    },
    age: {
      type: Number,
    },
    phone: {
      type: String,
      required: true,
    },
    gender: {
      type: Number,
      enum: GenderEnum,
      default: GenderEnum.MALE,
    },
    role: {
      type: Number,
      enum: RoleEnum,
      default: RoleEnum.USER,
    },
    profileImage: {
      type: String,
      default: null,
    },
    provider: {
      type: String,
      enum: ProviderEnum,
      default: ProviderEnum.SYSTEM,
    },
    forgrtPasswordOtp: String,
    isConfirmed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

const userModel =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);
export default userModel;
export type HUser = HydratedDocument<IUser>;
