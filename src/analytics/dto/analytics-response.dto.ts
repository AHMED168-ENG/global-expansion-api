import { IsString, IsNumber, IsArray, IsObject } from "class-validator";

export class TopVendorDto {
  @IsNumber()
  id: number;

  @IsString()
  name: string;

  @IsNumber()
  avgScore: number;

  @IsNumber()
  matchCount: number;

  @IsNumber()
  rating: number;
}

export class CountryAnalyticsDto {
  @IsString()
  country: string;

  @IsArray()
  topVendors: TopVendorDto[];

  @IsNumber()
  documentCount: number;

  @IsNumber()
  totalMatches: number;
}

export class AnalyticsResponseDto {
  @IsArray()
  countries: CountryAnalyticsDto[];

  @IsObject()
  summary: {
    totalCountries: number;
    totalVendors: number;
    totalDocuments: number;
    totalMatches: number;
  };
}
