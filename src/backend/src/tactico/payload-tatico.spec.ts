/**
 * MCFC-T-UNT-TRN-01 — validador geometria payload tático.
 */
import { validarPayloadTatico } from './payload-tatico';

describe('payload-tatico (MCFC-T-UNT-TRN-01)', () => {
  it('aceita payload vazio com versao_schema 1', () => {
    const p = validarPayloadTatico({
      versao_schema: 1,
      pecas: [],
      setas: [],
    });
    expect(p.versao_schema).toBe(1);
    expect(p.pecas).toEqual([]);
  });

  it('rejeita coordenadas fora de 0–100', () => {
    expect(() =>
      validarPayloadTatico({
        versao_schema: 1,
        pecas: [
          {
            id: 'a',
            tipo_slug: 'bola',
            pos_x: 150,
            pos_y: 10,
          },
        ],
        setas: [],
      }),
    ).toThrow();
  });

  it('exige pelo menos 2 pontos em seta', () => {
    expect(() =>
      validarPayloadTatico({
        versao_schema: 1,
        pecas: [],
        setas: [
          {
            id: 's1',
            tipo_slug: 'passe',
            pontos: [{ x: 10, y: 10 }],
          },
        ],
      }),
    ).toThrow();
  });
});
