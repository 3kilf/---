import { SetMetadata } from '@nestjs/common';
import { Role } from '../../modules/users/entities/user.entity';
import { ROLES_KEY } from '../guards/roles.guard';

export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
