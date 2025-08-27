import { forwardRef, Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ProjectsController } from "./projects.controller";
import { ProjectsService } from "./projects.service";
import { Project } from "./entities/project.entity";
import { Client } from "../clients/entities/client.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, Client]),
    forwardRef(() => require("../matches/matches.module").MatchesModule),
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}
