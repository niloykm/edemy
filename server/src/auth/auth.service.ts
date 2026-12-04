import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OAuth2Client } from 'google-auth-library';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { User } from '../entities/user.entity';

@Injectable()
export class AuthService {
  private readonly googleClient = new OAuth2Client();

  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  private sanitizeUser(user: User) {
    const safeUser: Record<string, any> = { ...user };
    delete safeUser.password;
    return safeUser;
  }

  async googleLogin(body: { idToken?: string; credential?: string }) {
    const idToken = body?.idToken || body?.credential;
    if (!idToken || typeof idToken !== 'string' || !idToken.trim()) {
      throw new UnauthorizedException('Missing Google ID token');
    }

    const audience = this.configService.get<string>('GOOGLE_CLIENT_ID');
    if (!audience || !audience.trim()) {
      throw new UnauthorizedException('Google OAuth is not configured on the server');
    }

    let payload;
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: idToken.trim(),
        audience: audience.trim(),
      });
      payload = ticket.getPayload();
    } catch {
      throw new UnauthorizedException('Invalid Google ID token');
    }

    if (!payload?.sub || !payload?.email || payload.email_verified !== true) {
      throw new UnauthorizedException('Unverified or incomplete Google ID token');
    }

    const googleId = payload.sub;
    const email = payload.email.trim().toLowerCase();
    const name = (payload.name || email.split('@')[0]).trim();
    const imageUrl =
      payload.picture ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;

    let user = await this.userRepo.findOne({ where: { id: googleId } });
    if (!user) {
      user = await this.userRepo.findOne({ where: { email } });
    }

    if (!user) {
      user = this.userRepo.create({
        id: googleId,
        name,
        email,
        imageUrl,
        role: 'student',
        studentIds: [],
        enrolledCourses: [],
      });
      await this.userRepo.save(user);
    }

    const jwtPayload = { sub: user.id, email: user.email, role: user.role, name: user.name };
    return {
      token: this.jwtService.sign(jwtPayload),
      user: this.sanitizeUser(user),
    };
  }

  async emailRegister(body: { email: string; name: string; password?: string }) {
    const email = body?.email?.trim().toLowerCase();
    const name = body?.name?.trim();
    const password = body?.password;

    if (!email || !email.includes('@')) {
      throw new BadRequestException('Valid email is required');
    }
    if (!name) {
      throw new BadRequestException('Name is required');
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters long');
    }

    const existing = await this.userRepo
      .createQueryBuilder('user')
      .where('LOWER(user.email) = :email', { email })
      .getOne();
    if (existing) {
      throw new UnauthorizedException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = this.userRepo.create({
      id: `email_${randomUUID()}`,
      name,
      email,
      password: hashedPassword,
      imageUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
      role: 'student',
      studentIds: [],
      enrolledCourses: [],
    });
    await this.userRepo.save(user);

    const payload = { sub: user.id, email: user.email, role: user.role, name: user.name };
    return {
      token: this.jwtService.sign(payload),
      user: this.sanitizeUser(user),
    };
  }

  async emailLogin(body: { email: string; password?: string }) {
    const email = body?.email?.trim().toLowerCase();
    const password = body?.password;

    if (!email || !password || typeof password !== 'string') {
      throw new UnauthorizedException('Invalid email or password');
    }

    const user = await this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('LOWER(user.email) = :email', { email })
      .getOne();

    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = { sub: user.id, email: user.email, role: user.role, name: user.name };
    return {
      token: this.jwtService.sign(payload),
      user: this.sanitizeUser(user),
    };
  }

  async verifyToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
