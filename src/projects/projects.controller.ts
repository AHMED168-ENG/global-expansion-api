import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { ProjectsService } from "./projects.service";
import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { UserRole } from "../common/enums/user-role.enum";
import { MatchesService } from "../matches/matches.service";

@Controller("projects")
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    @Inject(forwardRef(() => MatchesService))
    private readonly matchesService: MatchesService
  ) {}

  @Post()
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  create(@Body() createProjectDto: CreateProjectDto, @Request() req) {
    return this.projectsService.create(createProjectDto, req.user.id);
  }

  @Get()
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  findAll(@Request() req) {
    return this.projectsService.findAll(req.user.id, req.user.role);
  }

  @Get(":id")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  findOne(@Param("id") id: string, @Request() req) {
    return this.projectsService.findOne(+id, req.user.id, req.user.role);
  }

  @Post(":id/matches/rebuild")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  async rebuildMatches(@Param("id") id: string, @Request() req) {
    // Verify the user can access this project
    await this.projectsService.findOne(+id, req.user.id, req.user.role);

    // Rebuild matches
    return this.matchesService.rebuildMatches(+id);
  }

  @Patch(":id")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  update(
    @Param("id") id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Request() req
  ) {
    return this.projectsService.update(
      +id,
      updateProjectDto,
      req.user.id,
      req.user.role
    );
  }

  @Delete(":id")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  remove(@Param("id") id: string, @Request() req) {
    return this.projectsService.remove(+id, req.user.id, req.user.role);
  }
}
