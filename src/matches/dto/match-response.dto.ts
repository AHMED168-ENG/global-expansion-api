import { IsNumber, IsString, IsOptional, IsDate } from "class-validator";

export class MatchResponseDto {
  @IsNumber()
  id: number;

  @IsNumber()
  project_id: number;

  @IsNumber()
  vendor_id: number;

  @IsNumber()
  score: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsDate()
  created_at: Date;

  project?: any;
  vendor?: any;
}
