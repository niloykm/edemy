import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { User } from '../entities/user.entity';

const ALLOWED_ROLES = new Set(['student', 'teacher', 'parent', 'admin']);

@Controller('api/users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @Roles('admin')
  async getAll() {
    return this.userService.findAll();
  }

  @Get('profile')
  async getProfile(@Req() req: any) {
    return this.userService.findOne(req.user.sub);
  }

  @Put('profile')
  async updateProfile(@Req() req: any, @Body() body: any) {
    if (body && 'role' in body && body.role !== undefined) {
      throw new ForbiddenException('Forbidden: Only admins can change user roles');
    }

    const updates: Partial<User> = {};
    if (typeof body?.name === 'string' && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body?.imageUrl === 'string' && body.imageUrl.trim()) {
      updates.imageUrl = body.imageUrl.trim();
    }

    if (Object.keys(updates).length === 0) {
      throw new BadRequestException('No valid fields provided for update');
    }

    return this.userService.update(req.user.sub, updates);
  }

  @Post('wishlist')
  async toggleWishlist(@Req() req: any, @Body() body: { courseId: string }) {
    return this.userService.toggleWishlist(req.user.sub, body.courseId);
  }

  @Get('parent/students')
  @Roles('parent', 'admin')
  async getStudents(@Req() req: any) {
    return this.userService.getLinkedStudents(req.user.sub);
  }

  @Post('link-student')
  @Roles('parent', 'admin')
  async linkStudent(@Req() req: any, @Body() body: { email: string }) {
    return this.userService.linkStudent(req.user.sub, body.email);
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const isAdmin = req.user.role === 'admin';
    const isOwner = req.user.sub === id;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('Forbidden: You can only update your own account');
    }

    const updates: Partial<User> = {};
    if (typeof body?.name === 'string' && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body?.imageUrl === 'string' && body.imageUrl.trim()) {
      updates.imageUrl = body.imageUrl.trim();
    }

    if (body && 'role' in body && body.role !== undefined) {
      if (!isAdmin) {
        throw new ForbiddenException('Forbidden: Only admins can change user roles');
      }
      if (typeof body.role !== 'string' || !ALLOWED_ROLES.has(body.role)) {
        throw new BadRequestException('Invalid role');
      }
      updates.role = body.role;
    }

    if (Object.keys(updates).length === 0) {
      throw new BadRequestException('No valid fields provided for update');
    }

    return this.userService.update(id, updates);
  }

  @Delete(':id')
  @Roles('admin')
  async delete(@Param('id') id: string) {
    return this.userService.delete(id);
  }
}
