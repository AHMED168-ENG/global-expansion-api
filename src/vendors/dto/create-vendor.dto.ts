import {
  IsString,
  IsArray,
  IsNumber,
  IsOptional,
  IsEmail,
  IsEnum,
  Min,
  Max,
} from "class-validator";
import { ServiceType } from "../../common/enums/service-type.enum";

export class CreateVendorDto {
  @IsString()
  name: string;

  @IsArray()
  @IsString({ each: true })
  countries_supported: string[];

  @IsArray()
  @IsEnum(ServiceType, { each: true })
  services_offered: ServiceType[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  rating?: number = 0;

  @IsOptional()
  @IsNumber()
  @Min(1)
  response_sla_hours?: number = 24;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
