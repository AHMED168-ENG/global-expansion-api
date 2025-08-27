import { IsString, IsObject, IsOptional } from "class-validator";

export class NotificationDto {
  @IsString()
  to: string;

  @IsString()
  subject: string;

  @IsString()
  template: string;

  @IsObject()
  data: Record<string, any>;

  @IsOptional()
  @IsString()
  html?: string;
}
