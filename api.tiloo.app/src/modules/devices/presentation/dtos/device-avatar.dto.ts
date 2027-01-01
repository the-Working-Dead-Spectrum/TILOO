import { IsIn } from 'class-validator';

// Must match the pets offered by the mobile app.
export const DEVICE_AVATARS = ['otter', 'cat', 'dog', 'panda', 'lion', 'rabbit', 'fox', 'turtle'];

export class DeviceAvatarDto {
  @IsIn(DEVICE_AVATARS)
  avatar: string;
}
