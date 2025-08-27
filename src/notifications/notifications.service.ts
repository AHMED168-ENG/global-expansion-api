import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import { Project } from "../projects/entities/project.entity";
import { Vendor } from "../vendors/entities/vendor.entity";

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const smtpHost = this.configService.get("SMTP_HOST");
    const smtpPort = this.configService.get("SMTP_PORT");
    const smtpUser = this.configService.get("SMTP_USER");
    const smtpPass = this.configService.get("SMTP_PASS");

    if (smtpHost && smtpUser) {
      this.transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(smtpPort) || 587,
        secure: false,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      this.logger.log("SMTP transporter initialized");
    } else {
      this.logger.warn("SMTP configuration missing, using mock service");
    }
  }

  async sendMatchNotification(
    clientEmail: string,
    project: Project,
    vendor: Vendor,
    score: number
  ): Promise<void> {
    const subject = `New Vendor Match Found for ${project.country}`;
    const html = this.generateMatchEmailTemplate(project, vendor, score);

    await this.sendEmail({
      to: clientEmail,
      subject,
      template: "match-notification",
      data: {
        project,
        vendor,
        score,
      },
      html,
    });
  }

  async sendSLAExpiredNotification(
    adminEmail: string,
    vendor: Vendor
  ): Promise<void> {
    const subject = `SLA Expired Alert - ${vendor.name}`;
    const html = this.generateSLAEmailTemplate(vendor);

    await this.sendEmail({
      to: adminEmail,
      subject,
      template: "sla-expired",
      data: {
        vendor,
      },
      html,
    });
  }

  async sendWelcomeEmail(
    clientEmail: string,
    companyName: string
  ): Promise<void> {
    const subject = `Welcome to Expanders360 - ${companyName}`;
    const html = this.generateWelcomeEmailTemplate(companyName);

    await this.sendEmail({
      to: clientEmail,
      subject,
      template: "welcome",
      data: {
        companyName,
      },
      html,
    });
  }

  private async sendEmail(emailData: {
    to: string;
    subject: string;
    template: string;
    data: Record<string, any>;
    html?: string;
  }): Promise<void> {
    try {
      if (!this.transporter) {
        this.logger.log(
          `[MOCK EMAIL] To: ${emailData.to}, Subject: ${emailData.subject}`
        );
        this.logger.log(`[MOCK EMAIL] Template: ${emailData.template}`);
        this.logger.log(
          `[MOCK EMAIL] Data: ${JSON.stringify(emailData.data, null, 2)}`
        );
        return;
      }

      const mailOptions = {
        from: this.configService.get("SMTP_USER"),
        to: emailData.to,
        subject: emailData.subject,
        html:
          emailData.html ||
          this.generateGenericTemplate(emailData.subject, emailData.data),
      };

      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `Email sent successfully to ${emailData.to}: ${result.messageId}`
      );
    } catch (error) {
      this.logger.error(`Failed to send email to ${emailData.to}:`, error);
      throw error;
    }
  }

  private generateMatchEmailTemplate(
    project: Project,
    vendor: Vendor,
    score: number
  ): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c5aa0;">New Vendor Match Found!</h2>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Project Details:</h3>
          <p><strong>Country:</strong> ${project.country}</p>
          <p><strong>Services Needed:</strong> ${project.services_needed.join(", ")}</p>
          <p><strong>Budget:</strong> $${project.budget.toLocaleString()}</p>
        </div>

        <div style="background-color: #e8f4f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Matched Vendor:</h3>
          <p><strong>Name:</strong> ${vendor.name}</p>
          <p><strong>Services:</strong> ${vendor.services_offered.join(", ")}</p>
          <p><strong>Rating:</strong> ${vendor.rating}/5</p>
          <p><strong>Response SLA:</strong> ${vendor.response_sla_hours} hours</p>
          <p><strong>Match Score:</strong> <span style="font-size: 18px; color: #28a745; font-weight: bold;">${score}</span></p>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <p>Log in to your dashboard to view more details and contact this vendor.</p>
        </div>

        <div style="border-top: 1px solid #ddd; padding-top: 20px; color: #666; font-size: 12px;">
          <p>Best regards,<br>The Expanders360 Team</p>
        </div>
      </div>
    `;
  }

  private generateSLAEmailTemplate(vendor: Vendor): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc3545;">SLA Expired Alert</h2>
        
        <div style="background-color: #f8d7da; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc3545;">
          <h3>Vendor Details:</h3>
          <p><strong>Name:</strong> ${vendor.name}</p>
          <p><strong>Email:</strong> ${vendor.email || "Not provided"}</p>
          <p><strong>SLA Hours:</strong> ${vendor.response_sla_hours} hours</p>
          <p><strong>Countries:</strong> ${vendor.countries_supported.join(", ")}</p>
        </div>

        <p>This vendor's SLA has expired. Please take appropriate action.</p>

        <div style="border-top: 1px solid #ddd; padding-top: 20px; color: #666; font-size: 12px;">
          <p>Automated Alert - Expanders360 System</p>
        </div>
      </div>
    `;
  }

  private generateWelcomeEmailTemplate(companyName: string): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c5aa0;">Welcome to Expanders360!</h2>
        
        <p>Dear ${companyName} team,</p>
        
        <p>Welcome to Expanders360! We're excited to help you expand your business into new markets with ease.</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Getting Started:</h3>
          <ul>
            <li>Create your first expansion project</li>
            <li>Upload relevant market research documents</li>
            <li>Get matched with top-rated vendors</li>
            <li>Track your expansion progress</li>
          </ul>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <p>If you have any questions, don't hesitate to reach out to our support team.</p>
        </div>

        <div style="border-top: 1px solid #ddd; padding-top: 20px; color: #666; font-size: 12px;">
          <p>Best regards,<br>The Expanders360 Team</p>
        </div>
      </div>
    `;
  }

  private generateGenericTemplate(subject: string, data: any): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>${subject}</h2>
        <pre style="background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
${JSON.stringify(data, null, 2)}
        </pre>
      </div>
    `;
  }
}
