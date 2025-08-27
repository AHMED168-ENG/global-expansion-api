import { ResearchDocument } from "../src/documents/schemas/document.schema";
import { connect, connection, Schema, model } from "mongoose";

async function seedMongoDB() {
  console.log("🌱 Starting MongoDB seeding...");

  const mongoUri =
    process.env.MONGODB_URI || "mongodb://localhost:27017/expanders360";
  await connect(mongoUri);

  // Clear existing documents
  await connection.db.dropDatabase();
  console.log("🗑️ Cleared existing MongoDB data");

  // Create sample documents
  const documents = [
    {
      projectId: 1, // UAE project
      title: "UAE Market Analysis Report 2024",
      content:
        "Comprehensive analysis of UAE market opportunities for tech startups. The UAE presents significant growth potential with favorable business environment, strategic location, and government initiatives supporting innovation.",
      tags: ["market-analysis", "UAE", "tech", "startup"],
      fileType: "pdf",
      country: "UAE",
      uploadedBy: "john@techstartup.com",
      fileSize: 2048576,
      metadata: {
        pages: 45,
        language: "en",
        classification: "market-research",
      },
    },
    {
      projectId: 1,
      title: "Dubai Free Zone Comparison",
      content:
        "Detailed comparison of different free zones in Dubai including DIFC, DMCC, and DAFZA. Analysis covers licensing requirements, costs, benefits, and industry focus areas.",
      tags: ["free-zones", "Dubai", "legal", "licensing"],
      fileType: "docx",
      country: "UAE",
      uploadedBy: "john@techstartup.com",
      fileSize: 1536000,
      metadata: {
        pages: 28,
        language: "en",
        classification: "legal-research",
      },
    },
    {
      projectId: 2, // Singapore project
      title: "ASEAN Market Entry Strategy",
      content:
        "Strategic roadmap for entering Southeast Asian markets through Singapore. Covers regulatory environment, talent acquisition, and regional expansion opportunities.",
      tags: ["ASEAN", "Singapore", "strategy", "expansion"],
      fileType: "pdf",
      country: "Singapore",
      uploadedBy: "john@techstartup.com",
      fileSize: 3072000,
      metadata: {
        pages: 62,
        language: "en",
        classification: "strategy-document",
      },
    },
    {
      projectId: 3, // Germany project
      title: "European Logistics Network Analysis",
      content:
        "Analysis of European logistics infrastructure with focus on Germany as distribution hub. Includes supply chain optimization recommendations and cost analysis.",
      tags: ["logistics", "Germany", "Europe", "supply-chain"],
      fileType: "xlsx",
      country: "Germany",
      uploadedBy: "sarah@globalcorp.com",
      fileSize: 4096000,
      metadata: {
        sheets: 12,
        language: "en",
        classification: "logistics-analysis",
      },
    },
    {
      projectId: 3,
      title: "German Tax Compliance Guide",
      content:
        "Comprehensive guide to German tax regulations for international businesses. Covers VAT, corporate tax, and compliance requirements for foreign companies.",
      tags: ["tax", "Germany", "compliance", "legal"],
      fileType: "pdf",
      country: "Germany",
      uploadedBy: "sarah@globalcorp.com",
      fileSize: 2560000,
      metadata: {
        pages: 38,
        language: "en",
        classification: "tax-compliance",
      },
    },
    {
      projectId: 4, // UK project
      title: "UK Market Research Final Report",
      content:
        "Final market research report for UK expansion. Includes competitor analysis, customer segments, pricing strategy, and market entry recommendations.",
      tags: ["UK", "market-research", "completed", "final-report"],
      fileType: "pdf",
      country: "UK",
      uploadedBy: "sarah@globalcorp.com",
      fileSize: 5120000,
      metadata: {
        pages: 89,
        language: "en",
        classification: "final-report",
        status: "completed",
      },
    },
  ];

  // Insert documents using the mongoose model
  //   const DocumentModel = connection.model(
  //     "ResearchDocument",
  //     new connection.Schema(
  //       {
  //         projectId: Number,
  //         title: String,
  //         content: String,
  //         tags: [String],
  //         fileType: String,
  //         uploadedBy: String,
  //         fileSize: Number,
  //         country: String,
  //         metadata: Object,
  //       },
  //       { timestamps: true }
  //     )
  //   );

  const DocumentModel = model(
    "ResearchDocument",
    new Schema(
      {
        projectId: Number,
        title: String,
        content: String,
        tags: [String],
        fileType: String,
        uploadedBy: String,
        fileSize: Number,
        country: String,
        metadata: Object,
      },
      { timestamps: true }
    )
  );

  await DocumentModel.insertMany(documents);

  console.log("✅ MongoDB documents seeded");
  console.log(`📊 Created ${documents.length} research documents`);

  await connection.close();
}
seedMongoDB();
export { seedMongoDB };
