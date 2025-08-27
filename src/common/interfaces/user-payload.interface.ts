import { UserRole } from "../enums/user-role.enum";

export interface UserPayload {
  id: number;
  email: string;
  role: UserRole;
}
