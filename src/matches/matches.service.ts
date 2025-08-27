import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Match } from "./entities/match.entity";
import { Project } from "../projects/entities/project.entity";
import { Vendor } from "../vendors/entities/vendor.entity";
import { NotificationsService } from "../notifications/notifications.service";
import { ServiceType } from "../common/enums/service-type.enum";

@Injectable()
export class MatchesService {
  constructor(
    @InjectRepository(Match)
    private matchRepository: Repository<Match>,
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    private notificationsService: NotificationsService
  ) {}

  async rebuildMatches(projectId: number): Promise<Match[]> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
      relations: ["client"],
    });

    if (!project) {
      throw new NotFoundException("Project not found");
    }

    // Find matching vendors
    const matchingVendors = await this.vendorRepository
      .createQueryBuilder("vendor")
      .where("JSON_CONTAINS(vendor.countries_supported, :country)", {
        country: JSON.stringify(project.country),
      })
      .getMany();

    // Calculate scores and create/update matches
    const matches: Match[] = [];

    for (const vendor of matchingVendors) {
      const score = this.calculateMatchScore(project, vendor);

      if (score > 0) {
        // Use upsert logic (insert or update)
        let match = await this.matchRepository.findOne({
          where: { project_id: projectId, vendor_id: vendor.id },
        });

        if (!match) {
          match = this.matchRepository.create({
            project_id: projectId,
            vendor_id: vendor.id,
            score,
          });
        } else {
          match.score = score;
        }

        const savedMatch = await this.matchRepository.save(match);
        matches.push(savedMatch);

        // Send notification for new matches
        if (
          !match.created_at ||
          match.created_at.getTime() === savedMatch.updated_at.getTime()
        ) {
          await this.notificationsService.sendMatchNotification(
            project.client.email,
            project,
            vendor,
            score
          );
        }
      }
    }

    return matches;
  }

  private calculateMatchScore(project: Project, vendor: Vendor): number {
    let score = 0;

    // Check country overlap (required)
    if (!vendor.countries_supported.includes(project.country)) {
      return 0;
    }

    // Calculate service overlap
    const serviceOverlap = project.services_needed.filter((service) =>
      vendor.services_offered.includes(service)
    ).length;

    if (serviceOverlap === 0) {
      return 0;
    }

    // Score formula: services_overlap * 2 + rating + SLA_weight
    const slaWeight = Math.max(0, (48 - vendor.response_sla_hours) / 48) * 2; // Max 2 points for SLA
    score = serviceOverlap * 2 + vendor.rating + slaWeight;

    return Math.round(score * 100) / 100; // Round to 2 decimal places
  }

  async findMatchesByProject(projectId: number): Promise<Match[]> {
    return this.matchRepository.find({
      where: { project_id: projectId },
      relations: ["vendor", "project"],
      order: { score: "DESC" },
    });
  }

  async findAll(): Promise<Match[]> {
    return this.matchRepository.find({
      relations: ["project", "vendor", "project.client"],
      order: { created_at: "DESC" },
    });
  }

  async getTopMatchesLast30Days(): Promise<any[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const matches = await this.matchRepository
      .createQueryBuilder("match")
      .leftJoinAndSelect("match.vendor", "vendor")
      .leftJoinAndSelect("match.project", "project")
      .where("match.created_at >= :thirtyDaysAgo", { thirtyDaysAgo })
      .getMany();

    // Group by country and calculate averages
    const countryStats = {};

    matches.forEach((match) => {
      const country = match.project.country;
      if (!countryStats[country]) {
        countryStats[country] = {
          vendors: {},
          totalMatches: 0,
        };
      }

      countryStats[country].totalMatches++;

      if (!countryStats[country].vendors[match.vendor.id]) {
        countryStats[country].vendors[match.vendor.id] = {
          vendor: match.vendor,
          scores: [],
          matchCount: 0,
        };
      }

      countryStats[country].vendors[match.vendor.id].scores.push(match.score);
      countryStats[country].vendors[match.vendor.id].matchCount++;
    });

    // Calculate averages and get top 3 per country
    const result = [];

    Object.keys(countryStats).forEach((country) => {
      const vendors = Object.values(countryStats[country].vendors)
        .map((vendorData: any) => ({
          vendor: vendorData.vendor,
          avgScore:
            vendorData.scores.reduce((a, b) => a + b, 0) /
            vendorData.scores.length,
          matchCount: vendorData.matchCount,
        }))
        .sort((a, b) => b.avgScore - a.avgScore)
        .slice(0, 3);

      result.push({
        country,
        topVendors: vendors,
        totalMatches: countryStats[country].totalMatches,
      });
    });

    return result;
  }
}
