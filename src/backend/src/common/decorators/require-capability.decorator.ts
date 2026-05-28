import { SetMetadata } from '@nestjs/common';

export const CAPABILITY_KEY = 'mcfc_capability';
export const RequireCapability = (capability: string) =>
  SetMetadata(CAPABILITY_KEY, capability);
