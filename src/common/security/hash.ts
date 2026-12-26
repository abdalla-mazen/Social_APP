import { hash, compare } from "bcrypt";

export async function hashValue(value : string , saltRounds = 12) : Promise<string> {
  return await hash(value, saltRounds);
}

export async function compareValue(value : string, hashedValue : string) : Promise<boolean> {
  return await compare(value, hashedValue);
}