import {
  IsString,
  IsNumber,
  IsArray,
  IsOptional,
  IsObject,
} from "class-validator";

export class CreateDocumentDto {
  @IsNumber()
  projectId: number;

  @IsString()
  title: string;

  @IsString()
  content: string;

  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @IsString()
  fileType: string;

  @IsOptional()
  @IsString()
  uploadedBy?: string;

  @IsOptional()
  @IsNumber()
  fileSize?: number;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
