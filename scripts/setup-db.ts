import { execSync } from "child_process";
import { seedMongoDB } from "./seed-mongodb";
import { seedDatabase } from "./seed-mysql";

async function setupDatabase() {
  console.log("🚀 Setting up databases...");

  try {
    // Seed MySQL
    console.log("1️⃣ Seeding MySQL database...");
    execSync("npx ts-node scripts/seed-mysql.ts", { stdio: "inherit" });

    // Seed MongoDB
    console.log("2️⃣ Seeding MongoDB database...");
    execSync("npx ts-node scripts/seed-mongodb.ts", { stdio: "inherit" });

    console.log("🎉 Database setup completed successfully!");
    console.log("\n📋 Next steps:");
    console.log("1. Start the application: npm run start:dev");
    console.log("2. Test the API endpoints");
    console.log("3. Login with provided credentials");
  } catch (error) {
    console.error("❌ Database setup failed:", error);
    process.exit(1);
  }
}

if (require.main === module) {
  if (process.argv[2] === "mysql") {
    seedDatabase();
  } else if (process.argv[2] === "mongodb") {
    seedMongoDB();
  } else {
    setupDatabase();
  }
}
