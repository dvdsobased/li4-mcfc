/**
 * MCFC-T-INT-AUD-02 — backups estado + auditoria paginada/export.
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const API = '/api/v1';
const PRESIDENTE_EMAIL = 'presidente@mcfc.demo';

describe('Auditoria & Backups (integração)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  async function login(email: string): Promise<string> {
    const solicitar = await request(app.getHttpServer())
      .post(`${API}/auth/magic-link/solicitar`)
      .send({ email })
      .expect(202);
    const token = solicitar.body.dados?.dev_token as string;
    const verificar = await request(app.getHttpServer())
      .post(`${API}/auth/magic-link/verificar`)
      .send({ token })
      .expect(200);
    return verificar.body.dados.access_token as string;
  }

  /** MCFC-T-INT-AUD-02 */
  it('estado backups e auditoria com paginação/facetas/export', async () => {
    const token = await login(PRESIDENTE_EMAIL);

    const backups = await request(app.getHttpServer())
      .get(`${API}/admin/backups/estado`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(backups.body.sucesso).toBe(true);
    expect(backups.body.dados.ultimo_backup?.estado).toBe('sucesso');

    const lista = await request(app.getHttpServer())
      .get(`${API}/admin/auditoria?pagina=1&limite=5`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(lista.body.meta).toBeDefined();
    expect(lista.body.meta.total).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(lista.body.facetas.tipos_evento)).toBe(true);

    const exportar = await request(app.getHttpServer())
      .get(`${API}/admin/auditoria/exportar`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(exportar.body.dados.total).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(exportar.body.dados.eventos)).toBe(true);
  });
});
