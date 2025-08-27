import {
  IsString,
  IsArray,
  IsNumber,
  IsOptional,
  IsEnum,
  Min,
} from "class-validator";
import { ServiceType } from "../../common/enums/service-type.enum";
import { ProjectStatus } from "../../common/enums/project-status.enum";

export class CreateProjectDto {
  @IsString()
  country: string;

  @IsArray()
  @IsEnum(ServiceType, { each: true })
  services_needed: ServiceType[];

  @IsNumber()
  @Min(0)
  budget: number;

  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus = ProjectStatus.ACTIVE;

  @IsOptional()
  @IsString()
  description?: string;
}
