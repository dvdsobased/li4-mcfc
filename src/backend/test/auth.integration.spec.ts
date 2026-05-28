/**
 * MCFC-T-INT-AUT-01, MCFC-T-INT-AUT-02, MCFC-T-INT-SHL-01
 * @see docs/etapa2/17.estrategia-testes.md §4
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const API = '/api/v1';
const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PRESIDENTE_EMAIL = 'presidente@mcfc.demo';
const TREINADOR_EMAIL = 'treinador@mcfc.demo';

describe('Auth (integração)', () => {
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

    expect(solicitar.body.sucesso).toBe(true);
    const token = solicitar.body.dados?.dev_token as string;
    expect(token).toBeDefined();

    const verificar = await request(app.getHttpServer())
      .post(`${API}/auth/magic-link/verificar`)
      .send({ token })
      .expect(200);

    expect(verificar.body.sucesso).toBe(true);
    return verificar.body.dados.access_token as string;
  }

  /** MCFC-T-INT-AUT-01 */
  it('fluxo solicitar → verificar → contexto-activo → sessão reflecte contexto', async () => {
    const accessToken = await login(PRESIDENTE_EMAIL);

    const contexto = {
      temporada_id: TEMPORADA_ID,
      global: true,
    };

    const putCtx = await request(app.getHttpServer())
      .put(`${API}/auth/contexto-activo`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(contexto)
      .expect(200);

    expect(putCtx.body.sucesso).toBe(true);
    expect(putCtx.body.dados.temporada_id).toBe(TEMPORADA_ID);
    expect(putCtx.body.dados.global).toBe(true);

    const sessao = await request(app.getHttpServer())
      .get(`${API}/auth/sessao`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(sessao.body.sucesso).toBe(true);
    expect(sessao.body.dados.contexto_activo.temporada_id).toBe(TEMPORADA_ID);
    expect(sessao.body.dados.contexto_activo.global).toBe(true);
    expect(sessao.body.dados.capabilities).toEqual(
      expect.arrayContaining(['auth.sessao.ler', 'auth.contexto.definir']),
    );
  });

  /** MCFC-T-INT-AUT-02 */
  it('GET /auth/sessao com Bearer devolve sessão e capabilities', async () => {
    const accessToken = await login(PRESIDENTE_EMAIL);

    const sessao = await request(app.getHttpServer())
      .get(`${API}/auth/sessao`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set(
        'X-MCFC-Contexto',
        encodeURIComponent(JSON.stringify({ temporada_id: TEMPORADA_ID })),
      )
      .expect(200);

    expect(sessao.body.sucesso).toBe(true);
    expect(sessao.body.dados.utilizador.email).toBe(PRESIDENTE_EMAIL);
    expect(Array.isArray(sessao.body.dados.capabilities)).toBe(true);
    expect(sessao.body.dados.capabilities.length).toBeGreaterThan(0);
  });

  /** MCFC-T-INT-SHL-01 */
  it('rota protegida devolve 403 sem capability pag.pagamento.validar', async () => {
    const accessToken = await login(TREINADOR_EMAIL);

    const res = await request(app.getHttpServer())
      .get(`${API}/_health/capability-check`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(403);

    expect(res.body.sucesso).toBe(false);
    expect(res.body.erro.codigo).toBe('FORBIDDEN');
    expect(res.body.erro.mensagem).toContain('pag.pagamento.validar');
  });

  it('presidente passa capability-check', async () => {
    const accessToken = await login(PRESIDENTE_EMAIL);

    await request(app.getHttpServer())
      .get(`${API}/_health/capability-check`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
  });
});
