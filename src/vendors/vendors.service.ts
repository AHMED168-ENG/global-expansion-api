import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { Vendor } from "./entities/vendor.entity";
import { CreateVendorDto } from "./dto/create-vendor.dto";
import { UpdateVendorDto } from "./dto/update-vendor.dto";
import { ServiceType } from "../common/enums/service-type.enum";

@Injectable()
export class VendorsService {
  constructor(
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>
  ) {}

  async create(createVendorDto: CreateVendorDto): Promise<Vendor> {
    const vendor = this.vendorRepository.create(createVendorDto);
    return this.vendorRepository.save(vendor);
  }

  async findAll(): Promise<Vendor[]> {
    return this.vendorRepository.find({
      relations: ["matches", "matches.project"],
    });
  }

  async findOne(id: number): Promise<Vendor> {
    const vendor = await this.vendorRepository.findOne({
      where: { id },
      relations: ["matches", "matches.project"],
    });

    if (!vendor) {
      throw new NotFoundException("Vendor not found");
    }

    return vendor;
  }

  async update(id: number, updateVendorDto: UpdateVendorDto): Promise<Vendor> {
    const vendor = await this.findOne(id);
    Object.assign(vendor, updateVendorDto);
    return this.vendorRepository.save(vendor);
  }

  async remove(id: number): Promise<void> {
    const vendor = await this.findOne(id);
    await this.vendorRepository.remove(vendor);
  }

  async findByCountryAndServices(
    country: string,
    services: ServiceType[]
  ): Promise<Vendor[]> {
    const query = this.vendorRepository
      .createQueryBuilder("vendor")
      .where("JSON_CONTAINS(vendor.countries_supported, :country)", {
        country: JSON.stringify(country),
      });

    // Add service overlap condition
    if (services && services.length > 0) {
      const serviceConditions = services
        .map(
          (service, index) =>
            `JSON_CONTAINS(vendor.services_offered, :service${index})`
        )
        .join(" OR ");

      query.andWhere(
        `(${serviceConditions})`,
        services.reduce((params, service, index) => {
          params[`service${index}`] = JSON.stringify(service);
          return params;
        }, {})
      );
    }

    return query.getMany();
  }

  async findTopVendorsByCountry(
    country: string,
    limit: number = 3
  ): Promise<Vendor[]> {
    return this.vendorRepository
      .createQueryBuilder("vendor")
      .leftJoinAndSelect("vendor.matches", "matches")
      .where("JSON_CONTAINS(vendor.countries_supported, :country)", {
        country: JSON.stringify(country),
      })
      .orderBy("vendor.rating", "DESC")
      .addOrderBy("vendor.response_sla_hours", "ASC")
      .limit(limit)
      .getMany();
  }

  async getVendorsWithExpiredSLA(): Promise<Vendor[]> {
    // This would typically check against actual response times
    // For now, we'll return vendors with SLA > 48 hours as "expired"
    return this.vendorRepository.find({
      where: {
        response_sla_hours: 48, // This is a simplified implementation
      },
    });
  }
}
