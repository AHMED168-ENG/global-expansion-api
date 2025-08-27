import { IsEmail, IsString, MinLength, IsOptional } from "class-validator";
import { UserRole } from "../../common/enums/user-role.enum";

export class CreateClientDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  company_name: string;

  @IsEmail()
  contact_email: string;

  @IsOptional()
  role?: UserRole = UserRole.CLIENT;
}
