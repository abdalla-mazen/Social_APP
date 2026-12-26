import userModel from "../../DB/model/user.model";
import { IUser } from "../interface/user.interface";
import { DatabaseRepository } from "./base.repository";

export class UserRepository extends DatabaseRepository<IUser> {
  constructor() {
    super(userModel);
  }
}
   export default new UserRepository