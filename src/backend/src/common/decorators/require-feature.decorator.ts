import { SetMetadata } from '@nestjs/common';

export const FEATURE_FLAG_KEY = 'mcfc_feature_flag';

/** Exige funcionalidade opcional activa (503 se desligada). */
export const RequireFeature = (slug: string) => SetMetadata(FEATURE_FLAG_KEY, slug);
