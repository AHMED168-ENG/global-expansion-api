import { Controller, Get, UseGuards } from "@nestjs/common";
import { AnalyticsService } from "./analytics.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { UserRole } from "../common/enums/user-role.enum";

@Controller("analytics")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get("top-vendors")
  @Roles(UserRole.ADMIN)
  getTopVendors() {
    return this.analyticsService.getTopVendorsAnalytics();
  }

  @Get("dashboard")
  @Roles(UserRole.ADMIN)
  getDashboardStats() {
    return this.analyticsService.getDashboardStats();
  }
}
