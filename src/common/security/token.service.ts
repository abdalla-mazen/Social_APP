import { UserRepository } from "../repository/user.repository";
import jwt, { SignOptions } from "jsonwebtoken";
import {
  ACCESS_ADMIN_TOKEN_SIGNTURE,
  ACCESS_USER_TOKEN_SIGNTURE,
  EXPIRE_IN_ACCESS,
  EXPIRE_IN_REFRESH,
  REFRESH_ADMIN_TOKEN_SIGNTURE,
  REFRESH_USER_TOKEN_SIGNTURE,
} from "../../config.service";
import { RoleEnum } from "../enums/user.enum";
import { GenerateTokenObject } from "../types/token.type";
import { TokenEnum } from "../enums/security.enum";
import {
  BadRequestException,
  NotFoundException,
} from "../../Middleware/exceptions";
import { Types } from "mongoose";
import { IUser } from "../interface/user.interface";

export class TokenService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async createToken({
    payload = {},
    signature = ACCESS_USER_TOKEN_SIGNTURE,
    options,
  }: {
    payload: object;
    signature: string;
    options?: SignOptions;
  }) {
    return jwt.sign(payload, signature, options);
  }

  async verifyToken({
    token = "",
    signature = ACCESS_USER_TOKEN_SIGNTURE,
  }: {
    token: string;
    signature: string;
  }) {
    return jwt.verify(token, signature);
  }

  async getTokenSignture({ role = RoleEnum.USER } = {}) {
    let signatures: GenerateTokenObject;
    switch (Number(role)) {
      case RoleEnum.ADMIN:
        signatures = {
          accessSignature: ACCESS_ADMIN_TOKEN_SIGNTURE,
          refreshSignature: REFRESH_ADMIN_TOKEN_SIGNTURE,
        };
        break;

      default:
        signatures = {
          accessSignature: ACCESS_USER_TOKEN_SIGNTURE,
          refreshSignature: REFRESH_USER_TOKEN_SIGNTURE,
        };
    }
    return signatures;
  }

  async getSignature({
    tokenType = TokenEnum.ACCESS,
    role = RoleEnum.USER,
  } = {}) {
    const signatures = await this.getTokenSignture({ role });
    return tokenType === TokenEnum.ACCESS
      ? signatures.accessSignature
      : signatures.refreshSignature;
  }

  async decodeToken({
    token,
    tokenType = TokenEnum.ACCESS,
  }: {
    token: string;
    tokenType: TokenEnum;
  }) {
    const decoded = jwt.decode(token);
    if (!decoded || typeof decoded === "string" || !decoded.aud?.length) {
      throw new BadRequestException("Missing token payload");
    }

    const role = Number(decoded!.aud[0]);
    const signature = await this.getSignature({ tokenType, role });

    const payload = await this.verifyToken({ token, signature });

    // if (!payload.sub) {
    //   throw new BadRequestException("Missing token payload");
    // }
    // const user = await this.userRepository.findById({ id: payload.sub });

    if (
      !payload.sub ||
      typeof payload.sub !== "string" ||
      !Types.ObjectId.isValid(payload.sub)
    ) {
      throw new BadRequestException("Invalid token payload");
    }
    const user = await this.userRepository.findById({
      id: new Types.ObjectId(payload.sub),
    });
    if (!user) {
      throw new NotFoundException("Invalid user");
    }
    return { user, payload };
  }

  async createLoginCredentials({ user, options = {} } : {
  user: IUser;
  options?: SignOptions;
}) {
    const { accessSignature, refreshSignature } = await this.getTokenSignture({
      role: user.role,
    });

    const access_token = await this.createToken({
      payload: { sub: user._id },
      signature: accessSignature,
      options: {
        ...options,
        audience: [user.role as unknown as string],
        expiresIn: EXPIRE_IN_ACCESS,
      },
    });
    const refresh_token = await this.createToken({
      payload: { sub: user._id },
      signature: refreshSignature,
      options: {
        ...options,
          audience: [user.role as unknown as string],
        expiresIn: EXPIRE_IN_REFRESH,
      },
    });
    return { access_token, refresh_token };
  }
}

export default new TokenService()