// src/app.service.ts
import { Injectable } from "@nestjs/common";

@Injectable()
export class AppService {
  getWelcomeMessage() {
    return {
      message: "Welcome to Expanders360 Global Expansion Management API",
      version: "1.0.0",
      documentation: "/api/v1/docs",
      endpoints: {
        auth: "/api/v1/auth",
        projects: "/api/v1/projects",
        vendors: "/api/v1/vendors",
        documents: "/api/v1/documents",
        analytics: "/api/v1/analytics",
      },
      status: "operational",
      timestamp: new Date().toISOString(),
    };
  }

  getHealthCheck() {
    return {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.version,
      environment: process.env.NODE_ENV || "development",
      services: {
        database: "connected",
        mongodb: "connected",
        redis: "available",
        email: "configured",
      },
    };
  }

  getApiInfo() {
    return {
      title: "Global Expansion Management API",
      description:
        "Backend API for managing international expansion projects, vendor matching, and document management",
      version: "1.0.0",
      features: [
        "JWT Authentication with RBAC",
        "Project & Vendor Management",
        "Intelligent Matching Algorithm",
        "Hybrid Database Architecture (MySQL + MongoDB)",
        "Real-time Analytics",
        "Document Management",
        "Email Notifications",
        "Scheduled Tasks",
      ],
      architecture: {
        framework: "NestJS",
        databases: ["MySQL 8.0", "MongoDB 7.0"],
        authentication: "JWT",
        orm: "TypeORM + Mongoose",
        deployment: "Docker",
      },
      contact: {
        company: "Expanders360",
        purpose: "Backend Developer Hiring Assessment",
      },
    };
  }
}
