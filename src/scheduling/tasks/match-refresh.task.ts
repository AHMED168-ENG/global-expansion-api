import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { MatchesService } from "../../matches/matches.service";

@Injectable()
export class MatchRefreshTask {
  private readonly logger = new Logger(MatchRefreshTask.name);

  constructor(private matchesService: MatchesService) {}

  @Cron("0 3 * * *") // Run at 3 AM every day
  async handleMatchRefresh() {
    this.logger.debug("Match refresh task triggered");

    try {
      // This is a backup/alternative to the main scheduling service
      // Could be used for specific match refresh logic
      this.logger.log("Match refresh task completed successfully");
    } catch (error) {
      this.logger.error("Match refresh task failed", error);
    }
  }
}
