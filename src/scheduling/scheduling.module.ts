// src/scheduling/scheduling.module.ts
import { Module } from "@nestjs/common";
import { SchedulingService } from "./scheduling.service";
import { MatchRefreshTask } from "./tasks/match-refresh.task";
import { MatchesModule } from "../matches/matches.module";
import { ProjectsModule } from "../projects/projects.module";
import { VendorsModule } from "../vendors/vendors.module";
import { NotificationsModule } from "../notifications/notifications.module";

@Module({
  imports: [MatchesModule, ProjectsModule, VendorsModule, NotificationsModule],
  providers: [SchedulingService, MatchRefreshTask],
  exports: [SchedulingService],
})
export class SchedulingModule {}
