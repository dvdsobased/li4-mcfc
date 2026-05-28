/** Tipos MIME permitidos para comprovativos (validação por magic bytes). */
const SIGNATURES: ReadonlyArray<{
  mime: string;
  ext: string;
  bytes: readonly number[];
}> = [
  { mime: 'image/jpeg', ext: '.jpg', bytes: [0xff, 0xd8, 0xff] },
  { mime: 'image/png', ext: '.png', bytes: [0x89, 0x50, 0x4e, 0x47] },
  { mime: 'image/webp', ext: '.webp', bytes: [0x52, 0x49, 0x46, 0x46] },
  { mime: 'application/pdf', ext: '.pdf', bytes: [0x25, 0x50, 0x44, 0x46] },
];

export type ComprovativoMime = (typeof SIGNATURES)[number]['mime'];

export function detectComprovativoMime(buffer: Buffer): ComprovativoMime | null {
  for (const sig of SIGNATURES) {
    if (buffer.length < sig.bytes.length) {
      continue;
    }
    const match = sig.bytes.every((b, i) => buffer[i] === b);
    if (match) {
      return sig.mime;
    }
  }
  return null;
}

export function extForComprovativoMime(mime: ComprovativoMime): string {
  const found = SIGNATURES.find((s) => s.mime === mime);
  return found?.ext ?? '.bin';
}
