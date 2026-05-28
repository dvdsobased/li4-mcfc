/**
 * MCFC-T-INT-SHL-02 — menu de sessão filtrado por capability.
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const API = '/api/v1';
const PRESIDENTE_EMAIL = 'presidente@mcfc.demo';
const TREINADOR_EMAIL = 'treinador@mcfc.demo';
const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

describe('Shell (MCFC-T-INT-SHL-02)', () => {
  let app: INestApplication;

  async function login(email: string): Promise<string> {
    const solicitar = await request(app.getHttpServer())
      .post(`${API}/auth/magic-link/solicitar`)
      .send({ email })
      .expect(202);
    const devToken = solicitar.body.dados?.dev_token;
    expect(devToken).toBeTruthy();

    const verificar = await request(app.getHttpServer())
      .post(`${API}/auth/magic-link/verificar`)
      .send({ token: devToken })
      .expect(200);

    return verificar.body.dados.access_token as string;
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('presidente vê item Validar pagamentos no menu', async () => {
    const accessToken = await login(PRESIDENTE_EMAIL);

    const res = await request(app.getHttpServer())
      .get(`${API}/auth/sessao/menu`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set(
        'X-MCFC-Contexto',
        encodeURIComponent(JSON.stringify({ temporada_id: TEMPORADA_ID })),
      )
      .expect(200);

    expect(res.body.sucesso).toBe(true);
    const rotas = res.body.dados.grupos.flatMap(
      (g: { items: { rota: string }[] }) =>
        g.items.map((i: { rota: string }) => i.rota),
    );
    expect(rotas).toContain('/pagamentos/validar');
    expect(rotas).toContain('/inicio');
  });

  it('treinador não vê Validar mas vê Eventos de campo', async () => {
    const accessToken = await login(TREINADOR_EMAIL);

    const res = await request(app.getHttpServer())
      .get(`${API}/auth/sessao/menu`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set(
        'X-MCFC-Contexto',
        encodeURIComponent(JSON.stringify({ temporada_id: TEMPORADA_ID })),
      )
      .expect(200);

    const rotas = res.body.dados.grupos.flatMap(
      (g: { items: { rota: string }[] }) =>
        g.items.map((i: { rota: string }) => i.rota),
    );
    expect(rotas).not.toContain('/pagamentos/validar');
    expect(rotas).toContain('/campo/eventos');
  });
});
