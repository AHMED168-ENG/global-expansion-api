import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { MatchesService } from "../matches/matches.service";
import { ProjectsService } from "../projects/projects.service";
import { VendorsService } from "../vendors/vendors.service";
import { NotificationsService } from "../notifications/notifications.service";
import { ProjectStatus } from "../common/enums/project-status.enum";

@Injectable()
export class SchedulingService {
  private readonly logger = new Logger(SchedulingService.name);

  constructor(
    private matchesService: MatchesService,
    private projectsService: ProjectsService,
    private vendorsService: VendorsService,
    private notificationsService: NotificationsService
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async refreshActiveProjectMatches() {
    this.logger.log("Starting daily match refresh for active projects...");

    try {
      // Get all active projects
      const activeProjects = await this.projectsService.findByStatus(
        ProjectStatus.ACTIVE
      );

      this.logger.log(
        `Found ${activeProjects.length} active projects to refresh`
      );

      let refreshedCount = 0;
      let errorCount = 0;

      for (const project of activeProjects) {
        try {
          await this.matchesService.rebuildMatches(project.id);
          refreshedCount++;
          this.logger.log(
            `Refreshed matches for project ${project.id} (${project.country})`
          );
        } catch (error) {
          errorCount++;
          this.logger.error(
            `Failed to refresh matches for project ${project.id}:`,
            error
          );
        }
      }

      this.logger.log(
        `Daily match refresh completed. Success: ${refreshedCount}, Errors: ${errorCount}`
      );
    } catch (error) {
      this.logger.error("Daily match refresh job failed:", error);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async checkExpiredSLAs() {
    this.logger.log("Checking for vendors with expired SLAs...");

    try {
      const vendorsWithExpiredSLA =
        await this.vendorsService.getVendorsWithExpiredSLA();

      if (vendorsWithExpiredSLA.length === 0) {
        this.logger.log("No vendors with expired SLAs found");
        return;
      }

      this.logger.log(
        `Found ${vendorsWithExpiredSLA.length} vendors with expired SLAs`
      );

      // Send notification to admin (using a default admin email)
      const adminEmail = process.env.ADMIN_EMAIL || "admin@expanders360.com";

      for (const vendor of vendorsWithExpiredSLA) {
        try {
          await this.notificationsService.sendSLAExpiredNotification(
            adminEmail,
            vendor
          );
          this.logger.log(
            `SLA expiry notification sent for vendor: ${vendor.name}`
          );
        } catch (error) {
          this.logger.error(
            `Failed to send SLA notification for vendor ${vendor.id}:`,
            error
          );
        }
      }
    } catch (error) {
      this.logger.error("SLA check job failed:", error);
    }
  }

  @Cron(CronExpression.EVERY_WEEK)
  async weeklyAnalyticsReport() {
    this.logger.log("Generating weekly analytics report...");

    try {
      // This would typically generate and send a comprehensive report
      // For now, we'll just log the activity

      const allMatches = await this.matchesService.findAll();
      const recentMatches = allMatches.filter((match) => {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return match.created_at >= weekAgo;
      });

      this.logger.log(
        `Weekly report: ${recentMatches.length} new matches this week`
      );

      // Here you could send this data to admins via email
      // await this.notificationsService.sendWeeklyReport(adminEmail, reportData);
    } catch (error) {
      this.logger.error("Weekly analytics report failed:", error);
    }
  }

  // Manual trigger methods for testing/admin use
  async triggerMatchRefresh(projectId?: number) {
    this.logger.log(
      `Manually triggering match refresh${projectId ? ` for project ${projectId}` : ""}`
    );

    if (projectId) {
      return this.matchesService.rebuildMatches(projectId);
    } else {
      return this.refreshActiveProjectMatches();
    }
  }

  async triggerSLACheck() {
    this.logger.log("Manually triggering SLA check");
    return this.checkExpiredSLAs();
  }
}
