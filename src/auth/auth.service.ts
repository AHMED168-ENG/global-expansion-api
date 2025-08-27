import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";

import { Client } from "../clients/entities/client.entity";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { UserRole } from "../common/enums/user-role.enum";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Client)
    private clientRepository: Repository<Client>,
    private jwtService: JwtService
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password, company_name, contact_email } = registerDto;

    // Check if user already exists
    const existingClient = await this.clientRepository.findOne({
      where: { email },
    });
    if (existingClient) {
      throw new ConflictException("User with this email already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create client
    const client = this.clientRepository.create({
      email,
      password: hashedPassword,
      company_name,
      contact_email,
      role: UserRole.CLIENT,
    });

    const savedClient = await this.clientRepository.save(client);

    // Generate JWT token
    const payload = {
      sub: savedClient.id,
      email: savedClient.email,
      role: savedClient.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: savedClient.id,
        email: savedClient.email,
        company_name: savedClient.company_name,
        role: savedClient.role,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Find user
    const client = await this.clientRepository.findOne({ where: { email } });
    if (!client) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // Validate password
    const isPasswordValid = await bcrypt.compare(password, client.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // Generate JWT token
    const payload = {
      sub: client.id,
      email: client.email,
      role: client.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: client.id,
        email: client.email,
        company_name: client.company_name,
        role: client.role,
      },
    };
  }

  async validateUserById(id: number): Promise<Client | null> {
    return this.clientRepository.findOne({ where: { id } });
  }

  async createAdminUser(email: string, password: string, company_name: string) {
    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = this.clientRepository.create({
      email,
      password: hashedPassword,
      company_name,
      contact_email: email,
      role: UserRole.ADMIN,
    });

    return this.clientRepository.save(admin);
  }
}
