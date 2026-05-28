import { describe, expect, it } from 'vitest';
import {
  parseMcfcContextoHeader,
  serializeMcfcContextoHeader,
  TEMPORADA_SEED_ID,
} from '@/lib/mcfc-contexto';

describe('mcfc-contexto', () => {
  it('serializa e faz parse round-trip', () => {
    const ctx = { temporada_id: TEMPORADA_SEED_ID, global: true };
    const header = serializeMcfcContextoHeader(ctx);
    expect(parseMcfcContextoHeader(header)).toEqual(ctx);
  });
});
