import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { MatchesService } from "./matches.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { UserRole } from "../common/enums/user-role.enum";

@Controller("matches")
@UseGuards(JwtAuthGuard, RolesGuard)
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.matchesService.findAll();
  }

  @Get("project/:projectId")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  findMatchesByProject(@Param("projectId") projectId: string) {
    return this.matchesService.findMatchesByProject(+projectId);
  }
}
