import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from "@nestjs/common";
import { VendorsService } from "./vendors.service";
import { CreateVendorDto } from "./dto/create-vendor.dto";
import { UpdateVendorDto } from "./dto/update-vendor.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { UserRole } from "../common/enums/user-role.enum";

@Controller("vendors")
@UseGuards(JwtAuthGuard, RolesGuard)
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createVendorDto: CreateVendorDto) {
    return this.vendorsService.create(createVendorDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.CLIENT)
  findAll() {
    return this.vendorsService.findAll();
  }

  @Get("search")
  @Roles(UserRole.ADMIN, UserRole.CLIENT)
  searchVendors(
    @Query("country") country: string,
    @Query("services") services: string
  ) {
    const serviceArray = services ? services.split(",") : [];
    return this.vendorsService.findByCountryAndServices(
      country,
      serviceArray as any
    );
  }

  @Get(":id")
  @Roles(UserRole.ADMIN, UserRole.CLIENT)
  findOne(@Param("id") id: string) {
    return this.vendorsService.findOne(+id);
  }

  @Patch(":id")
  @Roles(UserRole.ADMIN)
  update(@Param("id") id: string, @Body() updateVendorDto: UpdateVendorDto) {
    return this.vendorsService.update(+id, updateVendorDto);
  }

  @Delete(":id")
  @Roles(UserRole.ADMIN)
  remove(@Param("id") id: string) {
    return this.vendorsService.remove(+id);
  }
}
