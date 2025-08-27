import { IsOptional, IsString, IsNumber, IsArray } from "class-validator";

export class SearchDocumentDto {
  @IsOptional()
  @IsNumber()
  projectId?: number;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  country?: string;
}
