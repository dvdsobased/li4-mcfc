/**
 * MCFC-T-INT-FED-01, MCFC-T-INT-FED-02
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const API = '/api/v1';
const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const ESCALAO_ID = '22222222-2222-4222-8222-222222222222';
const ATLETA_REGULAR_PESSOA = 'f0000001-0000-4000-8000-000000000001';
const EVENTO_JOGO_ID = '66666666-6666-4666-8666-666666666666';

describe('Federativo (integração)', () => {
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

  function ctxHeader() {
    return encodeURIComponent(
      JSON.stringify({ temporada_id: TEMPORADA_ID, escalao_id: ESCALAO_ID }),
    );
  }

  /** MCFC-T-INT-FED-01 */
  it('exportação portal AF Porto gera CSV quando dados válidos', async () => {
    const token = await login('presidente@mcfc.demo');

    const res = await request(app.getHttpServer())
      .post(`${API}/federativo/exportacoes/portal-af-porto`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .send({
        temporada_id: TEMPORADA_ID,
        escalao_id: ESCALAO_ID,
      })
      .expect(201);

    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados.estado).toBe('pronto');
    expect(res.body.dados.ficheiro_csv_url).toMatch(/\/uploads\/exports\/af-porto\//);
  });

  /** MCFC-T-INT-FED-02 */
  it('criar inscrição e listar por escalão', async () => {
    const token = await login('presidente@mcfc.demo');

    const criar = await request(app.getHttpServer())
      .post(`${API}/federativo/inscricoes`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .send({
        pessoa_id: ATLETA_REGULAR_PESSOA,
        temporada_id: TEMPORADA_ID,
        escalao_id: ESCALAO_ID,
        estado: 'submetida_externa',
        numero_federado: 'FPF-TEST-01',
      })
      .expect(201);

    expect(criar.body.dados.estado).toBe('submetida_externa');

    const lista = await request(app.getHttpServer())
      .get(`${API}/federativo/inscricoes`)
      .query({ temporada_id: TEMPORADA_ID, escalao_id: ESCALAO_ID })
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .expect(200);

    expect(lista.body.dados.length).toBeGreaterThan(0);
  });

  it('ficha de jogo PDF para evento', async () => {
    const token = await login('presidente@mcfc.demo');
    const res = await request(app.getHttpServer())
      .post(`${API}/campo/eventos/${EVENTO_JOGO_ID}/ficha-jogo`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .expect(201);

    expect(res.body.dados.pdf_url).toMatch(/\.pdf$/);
  });
});
