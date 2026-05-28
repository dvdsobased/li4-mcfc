/**
 * MCFC-T-INT-CFG-01
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

const API = '/api/v1';
const PRESIDENTE_EMAIL = 'presidente@mcfc.demo';

describe('Configuração (integração)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    prisma = moduleRef.get(PrismaService);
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

  /** MCFC-T-INT-CFG-01 */
  it('desactivar flag bar.stock_aproximado devolve 503 no endpoint gated', async () => {
    const token = await login(PRESIDENTE_EMAIL);

    await request(app.getHttpServer())
      .get(`${API}/config/demo/bar-stock`)
      .set('Authorization', `Bearer ${token}`)
      .expect(503);

    await request(app.getHttpServer())
      .patch(`${API}/config/funcionalidades-opcionais`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        flags: [{ slug: 'bar.stock_aproximado', activa: true }],
      })
      .expect(200);

    await request(app.getHttpServer())
      .get(`${API}/config/demo/bar-stock`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await request(app.getHttpServer())
      .patch(`${API}/config/funcionalidades-opcionais`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        flags: [{ slug: 'bar.stock_aproximado', activa: false }],
      })
      .expect(200);

    await request(app.getHttpServer())
      .get(`${API}/config/demo/bar-stock`)
      .set('Authorization', `Bearer ${token}`)
      .expect(503);
  });

  it('lista catálogos táticos seedados', async () => {
    const token = await login(PRESIDENTE_EMAIL);
    const res = await request(app.getHttpServer())
      .get(`${API}/config/catalogos/tatica`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.dados.tipos_peca.length).toBeGreaterThanOrEqual(8);
    expect(res.body.dados.tipos_seta.length).toBeGreaterThanOrEqual(6);
    expect(res.body.dados.categorias_exercicio.length).toBeGreaterThanOrEqual(7);
  });

  it('patch instância actualiza nome do clube', async () => {
    const token = await login(PRESIDENTE_EMAIL);
    const res = await request(app.getHttpServer())
      .patch(`${API}/config/instancia`)
      .set('Authorization', `Bearer ${token}`)
      .send({ nome_clube: 'MCFC Demo' })
      .expect(200);

    expect(res.body.dados.nome_clube).toBe('MCFC Demo');

    const row = await prisma.configuracaoInstancia.findFirst();
    expect(row?.nomeClube).toBe('MCFC Demo');
  });
});
