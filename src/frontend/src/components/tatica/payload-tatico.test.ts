import { describe, it, expect } from 'vitest';
import { emptyPayload } from './TacticalCanvas';

describe('TacticalCanvas payload', () => {
  it('emptyPayload tem versao_schema 1', () => {
    const p = emptyPayload();
    expect(p.versao_schema).toBe(1);
    expect(p.pecas).toEqual([]);
  });
});
