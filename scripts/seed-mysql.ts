// scripts/seed-mysql.ts
import { DataSource } from "typeorm";
import * as bcrypt from "bcryptjs";
import { Client } from "../src/clients/entities/client.entity";
import { Project } from "../src/projects/entities/project.entity";
import { Vendor } from "../src/vendors/entities/vendor.entity";
import { Match } from "../src/matches/entities/match.entity";
import { UserRole } from "../src/common/enums/user-role.enum";
import { ProjectStatus } from "../src/common/enums/project-status.enum";
import { ServiceType } from "../src/common/enums/service-type.enum";

const dataSource = new DataSource({
  type: "mysql",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_DATABASE || "expanders360",
  entities: [Client, Project, Vendor, Match],
  synchronize: true,
});

async function seedDatabase() {
  console.log("🌱 Starting MySQL database seeding...");

  await dataSource.initialize();

  const clientRepo = dataSource.getRepository(Client);
  const projectRepo = dataSource.getRepository(Project);
  const vendorRepo = dataSource.getRepository(Vendor);
  const matchRepo = dataSource.getRepository(Match);

  // إنشاء query runner لتنفيذ الاستعلامات المخصصة
  const queryRunner = dataSource.createQueryRunner();

  try {
    // تعطيل فحص المفاتيح الأجنبية مؤقتاً
    console.log("🔧 Disabling foreign key checks...");
    await queryRunner.query("SET FOREIGN_KEY_CHECKS = 0");

    // مسح البيانات الموجودة باستخدام DELETE مباشرة
    console.log("🗑️  Clearing existing data...");

    // مسح الجداول بالترتيب (التابعة أولاً) باستخدام DELETE
    await queryRunner.query("DELETE FROM `matches`");
    console.log("✅ Matches table cleared");

    await queryRunner.query("DELETE FROM `projects`");
    console.log("✅ Projects table cleared");

    await queryRunner.query("DELETE FROM `vendors`");
    console.log("✅ Vendors table cleared");

    await queryRunner.query("DELETE FROM `clients`");
    console.log("✅ Clients table cleared");

    // إعادة تعيين AUTO_INCREMENT للجداول
    await queryRunner.query("ALTER TABLE `clients` AUTO_INCREMENT = 1");
    await queryRunner.query("ALTER TABLE `vendors` AUTO_INCREMENT = 1");
    await queryRunner.query("ALTER TABLE `projects` AUTO_INCREMENT = 1");
    await queryRunner.query("ALTER TABLE `matches` AUTO_INCREMENT = 1");
    console.log("✅ Reset AUTO_INCREMENT counters");

    // إعادة تشغيل فحص المفاتيح الأجنبية
    console.log("🔧 Re-enabling foreign key checks...");
    await queryRunner.query("SET FOREIGN_KEY_CHECKS = 1");
  } catch (error) {
    console.error("❌ Error during data clearing:", error);
    // إعادة تشغيل فحص المفاتيح الأجنبية في حالة الخطأ
    await queryRunner.query("SET FOREIGN_KEY_CHECKS = 1");
    throw error;
  } finally {
    // تحرير query runner
    await queryRunner.release();
  }

  // Seed Clients
  console.log("👥 Seeding clients...");
  const adminPassword = await bcrypt.hash("admin123", 12);
  const clientPassword = await bcrypt.hash("client123", 12);

  const admin = clientRepo.create({
    email: "admin@expanders360.com", // حساب ادمن
    password: adminPassword,
    company_name: "Expanders360",
    contact_email: "admin@expanders360.com",
    role: UserRole.ADMIN,
  });

  const clients = [
    admin,
    clientRepo.create({
      email: "john@techstartup.com",
      password: clientPassword,
      company_name: "TechStartup Inc",
      contact_email: "john@techstartup.com",
      role: UserRole.CLIENT,
    }),
    clientRepo.create({
      email: "sarah@globalcorp.com",
      password: clientPassword,
      company_name: "Global Corp",
      contact_email: "sarah@globalcorp.com",
      role: UserRole.CLIENT,
    }),
  ];

  await clientRepo.save(clients);
  console.log("✅ Clients seeded");

  // Seed Vendors
  console.log("🏢 Seeding vendors...");
  const vendors = [
    vendorRepo.create({
      name: "Legal Solutions DMCC",
      countries_supported: ["UAE", "Saudi Arabia", "Qatar"],
      services_offered: [ServiceType.LEGAL_SETUP, ServiceType.TAX_COMPLIANCE],
      rating: 4.8,
      response_sla_hours: 12,
      email: "contact@legalsolutions.ae",
      phone: "+971-4-123-4567",
      description: "Leading legal services provider in the Middle East",
    }),
    vendorRepo.create({
      name: "Market Research Pro",
      countries_supported: ["UK", "Germany", "France", "Netherlands"],
      services_offered: [ServiceType.MARKET_RESEARCH, ServiceType.MARKETING],
      rating: 4.6,
      response_sla_hours: 24,
      email: "info@marketresearchpro.eu",
      phone: "+44-20-7123-4567",
      description: "Comprehensive market research and analysis",
    }),
    vendorRepo.create({
      name: "Asia Expansion Partners",
      countries_supported: ["Singapore", "Malaysia", "Thailand", "Vietnam"],
      services_offered: [
        ServiceType.LEGAL_SETUP,
        ServiceType.HIRING,
        ServiceType.OFFICE_SETUP,
      ],
      rating: 4.7,
      response_sla_hours: 18,
      email: "hello@asiaexpansion.com",
      phone: "+65-6123-4567",
      description: "Full-service expansion support across Southeast Asia",
    }),
    vendorRepo.create({
      name: "Global Banking Solutions",
      countries_supported: ["UAE", "UK", "Singapore", "Germany"],
      services_offered: [ServiceType.BANKING, ServiceType.TAX_COMPLIANCE],
      rating: 4.9,
      response_sla_hours: 8,
      email: "support@globalbanking.com",
      phone: "+971-4-987-6543",
      description: "International banking and financial compliance",
    }),
    vendorRepo.create({
      name: "Logistics Masters",
      countries_supported: ["Germany", "Netherlands", "France", "Belgium"],
      services_offered: [ServiceType.LOGISTICS, ServiceType.OFFICE_SETUP],
      rating: 4.4,
      response_sla_hours: 36,
      email: "ops@logisticsmasters.de",
      phone: "+49-30-123-4567",
      description: "Supply chain and logistics optimization",
    }),
  ];

  await vendorRepo.save(vendors);
  console.log("✅ Vendors seeded");

  // Seed Projects
  console.log("📋 Seeding projects...");
  const projects = [
    projectRepo.create({
      client_id: clients[1].id, // TechStartup Inc
      country: "UAE",
      services_needed: [ServiceType.LEGAL_SETUP, ServiceType.BANKING],
      budget: 50000,
      status: ProjectStatus.ACTIVE,
      description: "Expanding tech startup operations to Dubai",
    }),
    projectRepo.create({
      client_id: clients[1].id, // TechStartup Inc
      country: "Singapore",
      services_needed: [ServiceType.MARKET_RESEARCH, ServiceType.HIRING],
      budget: 75000,
      status: ProjectStatus.ACTIVE,
      description: "Market entry strategy for Southeast Asia",
    }),
    projectRepo.create({
      client_id: clients[2].id, // Global Corp
      country: "Germany",
      services_needed: [ServiceType.LOGISTICS, ServiceType.TAX_COMPLIANCE],
      budget: 120000,
      status: ProjectStatus.ACTIVE,
      description: "European distribution center setup",
    }),
    projectRepo.create({
      client_id: clients[2].id, // Global Corp
      country: "UK",
      services_needed: [ServiceType.MARKET_RESEARCH, ServiceType.LEGAL_SETUP],
      budget: 80000,
      status: ProjectStatus.COMPLETED,
      description: "UK market expansion completed",
    }),
  ];

  await projectRepo.save(projects);
  console.log("✅ Projects seeded");

  console.log("🎉 MySQL database seeding completed!");

  // Print summary
  console.log("\n📊 Seeding Summary:");
  console.log(`- ${clients.length} clients created`);
  console.log(`- ${vendors.length} vendors created`);
  console.log(`- ${projects.length} projects created`);
  console.log("\n🔐 Login Credentials:");
  console.log("Admin: admin@expanders360.com / admin123");
  console.log("Client 1: john@techstartup.com / client123");
  console.log("Client 2: sarah@globalcorp.com / client123");

  await dataSource.destroy();
}

// تشغيل الدالة مع معالجة الأخطاء
seedDatabase()
  .then(() => {
    console.log("✅ Seeding process completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Seeding process failed:", error);
    process.exit(1);
  });

export { seedDatabase };
