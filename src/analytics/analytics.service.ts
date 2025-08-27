import { Injectable } from "@nestjs/common";
import { MatchesService } from "../matches/matches.service";
import { DocumentsService } from "../documents/documents.service";
import { ProjectsService } from "../projects/projects.service";

@Injectable()
export class AnalyticsService {
  constructor(
    private matchesService: MatchesService,
    private documentsService: DocumentsService,
    private projectsService: ProjectsService
  ) {}

  async getTopVendorsAnalytics() {
    // Get top vendors per country from matches (last 30 days)
    const matchesData = await this.matchesService.getTopMatchesLast30Days();

    // Get document counts by country
    const documentCounts =
      await this.documentsService.getDocumentCountByCountry();

    // Combine the data
    const countriesAnalytics = await Promise.all(
      matchesData.map(async (countryData) => {
        const country = countryData.country;
        const topVendors = countryData.topVendors.map((vendorData) => ({
          id: vendorData.vendor.id,
          name: vendorData.vendor.name,
          avgScore: Math.round(vendorData.avgScore * 100) / 100,
          matchCount: vendorData.matchCount,
          rating: vendorData.vendor.rating,
          response_sla_hours: vendorData.vendor.response_sla_hours,
        }));

        return {
          country,
          topVendors,
          documentCount: documentCounts[country] || 0,
          totalMatches: countryData.totalMatches,
        };
      })
    );

    // Add countries that have documents but no matches
    const countriesWithDocuments = Object.keys(documentCounts);
    const countriesWithMatches = matchesData.map((d) => d.country);

    const documentOnlyCountries = countriesWithDocuments.filter(
      (country) => !countriesWithMatches.includes(country)
    );

    documentOnlyCountries.forEach((country) => {
      countriesAnalytics.push({
        country,
        topVendors: [],
        documentCount: documentCounts[country],
        totalMatches: 0,
      });
    });

    // Calculate summary
    const summary = {
      totalCountries: countriesAnalytics.length,
      totalVendors: [
        ...new Set(
          countriesAnalytics.flatMap((c) => c.topVendors.map((v) => v.id))
        ),
      ].length,
      totalDocuments: Object.values(documentCounts).reduce(
        (sum, count) => sum + count,
        0
      ),
      totalMatches: countriesAnalytics.reduce(
        (sum, c) => sum + c.totalMatches,
        0
      ),
    };

    return {
      countries: countriesAnalytics.sort(
        (a, b) => b.totalMatches - a.totalMatches
      ),
      summary,
    };
  }

  async getDashboardStats() {
    const [matchesData, documentCounts] = await Promise.all([
      this.matchesService.getTopMatchesLast30Days(),
      this.documentsService.getDocumentCountByCountry(),
    ]);

    const totalMatches = matchesData.reduce(
      (sum, country) => sum + country.totalMatches,
      0
    );
    const totalDocuments = Object.values(documentCounts).reduce(
      (sum, count) => sum + count,
      0
    );
    const totalCountries = new Set([
      ...matchesData.map((d) => d.country),
      ...Object.keys(documentCounts),
    ]).size;

    const totalVendors = [
      ...new Set(
        matchesData.flatMap((country) => Object.keys(country.vendors || {}))
      ),
    ].length;

    return {
      totalMatches,
      totalDocuments,
      totalCountries,
      totalVendors,
      matchesLast30Days: totalMatches,
      topCountriesByActivity: matchesData
        .sort((a, b) => b.totalMatches - a.totalMatches)
        .slice(0, 5)
        .map((country) => ({
          country: country.country,
          matches: country.totalMatches,
          documents: documentCounts[country.country] || 0,
        })),
    };
  }
}
