# Global Expansion Management API

🌍 **Expanders360** - A comprehensive backend API for managing international expansion projects, vendor matching, and document management.

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [Setup Instructions](#-setup-instructions)
- [Docker Deployment](#-docker-deployment)
- [Environment Variables](#-environment-variables)
- [Testing](#-testing)
- [Deployment](#-deployment)

## ✨ Features

### Core Functionality

- **JWT Authentication** with role-based access control (Client/Admin)
- **Project Management** for international expansion initiatives
- **Vendor Management** with comprehensive service offerings
- **Intelligent Matching Algorithm** connecting projects with suitable vendors
- **Document Management** using MongoDB for unstructured research data
- **Analytics Dashboard** with cross-database queries
- **Email Notifications** for matches and SLA alerts
- **Scheduled Jobs** for automatic match refresh and monitoring

### Key Endpoints

- `POST /auth/login` - User authentication
- `POST /auth/register` - Client registration
- `GET /projects` - List user projects
- `POST /projects/:id/matches/rebuild` - Generate vendor matches
- `GET /analytics/top-vendors` - Analytics with MySQL + MongoDB data
- `POST /documents` - Upload research documents
- `GET /documents/search` - Search documents by tags/content

## 🛠 Tech Stack

**Backend Framework:** NestJS (TypeScript)  
**Databases:** MySQL (relational) + MongoDB (documents)  
**Authentication:** JWT with Passport  
**ORM/ODM:** TypeORM + Mongoose  
**Scheduling:** NestJS Schedule  
**Email:** Nodemailer  
**Containerization:** Docker + Docker Compose

## 🏗 Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client App    │    │   Admin Panel   │    │  External APIs  │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   NestJS API    │
                    │  (Port 3000)    │
                    └─────────┬───────┘
                              │
                ┌─────────────┼─────────────┐
                │             │             │
        ┌───────▼───────┐ ┌──▼──┐ ┌────────▼────────┐
        │     MySQL     │ │Redis│ │    MongoDB      │
        │ (Structured)  │ │Cache│ │ (Documents)     │
        └───────────────┘ └─────┘ └─────────────────┘
```

### Database Design

**MySQL (Relational Data):**

- `clients` - User accounts and authentication
- `projects` - Expansion projects with structured data
- `vendors` - Service providers with capabilities
- `matches` - Project-vendor relationships with scores

**MongoDB (Document Store):**

- `research_documents` - Market research, reports, contracts
- Flexible schema for various document types
- Full-text search capabilities

## 📊 Database Schema

### MySQL Tables

```sql
-- Clients Table
CREATE TABLE clients (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  role ENUM('client', 'admin') DEFAULT 'client',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Projects Table
CREATE TABLE projects (
  id INT PRIMARY KEY AUTO_INCREMENT,
  client_id INT NOT NULL,
  country VARCHAR(100) NOT NULL,
  services_needed JSON NOT NULL,
  budget DECIMAL(15,2) NOT NULL,
  status ENUM('active', 'completed', 'on_hold', 'cancelled') DEFAULT 'active',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES clients(id)
);

-- Vendors Table
CREATE TABLE vendors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  countries_supported JSON NOT NULL,
  services_offered JSON NOT NULL,
  rating DECIMAL(3,2) DEFAULT 0,
  response_sla_hours INT DEFAULT 24,
  email VARCHAR(255),
  phone VARCHAR(50),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Matches Table
CREATE TABLE matches (
  id INT PRIMARY KEY AUTO_INCREMENT,
  project_id INT NOT NULL,
  vendor_id INT NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id),
  FOREIGN KEY (vendor_id) REFERENCES vendors(id),
  UNIQUE KEY unique_match (project_id, vendor_id)
);
```

### MongoDB Schema

```javascript
// Research Documents Collection
{
  projectId: Number,        // Reference to MySQL project
  title: String,
  content: String,          // Full document content
  tags: [String],          // Search tags
  fileType: String,        // pdf, docx, xlsx, etc.
  uploadedBy: String,      // User email
  fileSize: Number,
  country: String,         // For analytics grouping
  metadata: Object,        // Flexible additional data
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18+
- MySQL 8.0+
- MongoDB 7.0+
- Redis (optional, for caching)

### 1. Clone Repository

```bash
git clone <repository-url>
cd global-expansion-api
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 4. Database Setup

```bash
# Start databases (if using Docker)
docker-compose -f docker/docker-compose.dev.yml up mysql mongodb redis -d

# Run migrations and seeds
npm run setup:db
```

### 5. Start Development Server

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000/api/v1`

## 🐳 Docker Deployment

### Development Environment

```bash
# Start all services
docker-compose -f docker/docker-compose.dev.yml up

# Rebuild and start
docker-compose -f docker/docker-compose.dev.yml up --build
```

### Production Environment

```bash
# Build and start production containers
docker-compose -f docker/docker-compose.yml up -d

# View logs
docker-compose logs -f app
```

### Environment Variables

Create `.env` file with these variables:

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=expanders360

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/expansion_docs

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-email-password

# Application
PORT=3000
NODE_ENV=development

# Admin User
ADMIN_EMAIL=admin@expanders360.com
ADMIN_PASSWORD=admin123
```

## 🔄 Matching Algorithm

The vendor matching system uses the following formula:

```
Score = (Service Overlap × 2) + Vendor Rating + SLA Weight

Where:
- Service Overlap: Number of matching services between project and vendor
- Vendor Rating: 0-5 star rating
- SLA Weight: Bonus points for faster response times (max 2 points)
```

### Matching Rules:

1. **Country Requirement**: Vendor must support project's target country
2. **Service Overlap**: At least one service must overlap
3. **Scoring**: Higher scores indicate better matches
4. **Idempotent Updates**: Prevents duplicate matches

## 📚 API Documentation

### Authentication Endpoints

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "client@company.com",
  "password": "password123",
  "company_name": "My Company",
  "contact_email": "contact@company.com"
}
```

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "client@company.com",
  "password": "password123"
}
```

### Project Management

```http
POST /api/v1/projects
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "country": "UAE",
  "services_needed": ["legal_setup", "banking"],
  "budget": 50000,
  "description": "Dubai expansion project"
}
```

```http
POST /api/v1/projects/1/matches/rebuild
Authorization: Bearer <jwt-token>
```

### Document Management

```http
POST /api/v1/documents
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "projectId": 1,
  "title": "Market Research Report",
  "content": "Detailed analysis of target market...",
  "tags": ["market-research", "UAE"],
  "fileType": "pdf",
  "country": "UAE"
}
```

### Analytics

```http
GET /api/v1/analytics/top-vendors
Authorization: Bearer <admin-jwt-token>
```

Response includes cross-database analytics combining MySQL matches with MongoDB document counts.

## ⚡ Performance Features

- **Database Indexing**: Optimized queries with proper indexes
- **Caching Strategy**: Redis for frequently accessed data
- **Connection Pooling**: Efficient database connections
- **Async Processing**: Non-blocking operations for better performance
- **Pagination**: Large dataset handling

## 📈 Monitoring & Logging

- **Application Logs**: Structured logging with Winston
- **Health Checks**: Database connectivity monitoring
- **Error Tracking**: Comprehensive error handling
- **Performance Metrics**: Response time tracking

## 🧪 Testing

```bash
# Unit tests
npm run test

# Integration tests
npm run test:e2e

# Coverage report
npm run test:cov
```

## 🚀 Deployment Options

### Cloud Deployment

- **AWS**: ECS/Fargate with RDS and DocumentDB
- **Google Cloud**: Cloud Run with Cloud SQL and Firestore
- **Azure**: Container Instances with Azure Database
- **Railway**: Simple deployment with managed databases
- **Render**: Free tier with PostgreSQL and MongoDB

### Deployment Steps

1. Set up cloud databases (MySQL + MongoDB)
2. Configure environment variables
3. Deploy Docker container
4. Run database migrations
5. Set up monitoring and logging

## 📞 Support & Contact

For questions or support regarding this API:

- **Technical Issues**: Check the troubleshooting section
- **Feature Requests**: Create an issue in the repository
- **Documentation**: Refer to inline code comments and this README

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Role-Based Access Control**: Client/Admin permissions
- **Input Validation**: Comprehensive DTO validation
- **SQL Injection Prevention**: TypeORM parameterized queries
- **CORS Configuration**: Controlled cross-origin requests

## 📝 License

This project is developed for Expanders360 hiring assessment.

---

**Note**: This API demonstrates real-world backend development practices including hybrid database architecture, intelligent matching algorithms, and comprehensive system design. The implementation follows NestJS best practices and enterprise-level patterns.
