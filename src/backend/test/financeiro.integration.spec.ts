/**
 * MCFC-T-INT-FIN-01, MCFC-T-INT-FIN-02, MCFC-T-INT-FIN-03
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const API = '/api/v1';
const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const ITEM_CONC_BAR_ID = '99999999-9999-4999-8999-999999999991';
const ITEM_CONC_ENTREGA_ID = '99999999-9999-4999-8999-999999999992';
const LANC_PENDENTE_ID = '88888888-8888-4888-8888-888888888886';
const CATEGORIA_QUOTAS_ID = '88888888-8888-4888-8888-888888888881';
const CENTRO_CLUBE_ID = '88888888-8888-4888-8888-888888888882';
const TESOUREIRO_EMAIL = 'tesoureiro@mcfc.demo';
const TREINADOR_EMAIL = 'treinador@mcfc.demo';

describe('Financeiro (integração)', () => {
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

  function contextoHeader() {
    return encodeURIComponent(
      JSON.stringify({ temporada_id: TEMPORADA_ID }),
    );
  }

  /** MCFC-T-INT-FIN-01 — reconciliar item bar (UC-FIN-04) */
  it('reconciliar bar: 403 treinador, 200 tesoureiro', async () => {
    const treinadorToken = await login(TREINADOR_EMAIL);
    await request(app.getHttpServer())
      .post(`${API}/financeiro/conciliacao/itens/${ITEM_CONC_BAR_ID}/reconciliar`)
      .set('Authorization', `Bearer ${treinadorToken}`)
      .send({})
      .expect(403);

    const tesoureiroToken = await login(TESOUREIRO_EMAIL);
    const ok = await request(app.getHttpServer())
      .post(`${API}/financeiro/conciliacao/itens/${ITEM_CONC_BAR_ID}/reconciliar`)
      .set('Authorization', `Bearer ${tesoureiroToken}`)
      .send({})
      .expect(200);

    expect(ok.body.sucesso).toBe(true);
    expect(ok.body.dados.estado).toBe('reconciliado');
  });

  /** MCFC-T-INT-FIN-02 — reconciliar entrega PD (UC-FIN-03) */
  it('reconciliar entrega_pd: tesoureiro confirma', async () => {
    const tesoureiroToken = await login(TESOUREIRO_EMAIL);
    const res = await request(app.getHttpServer())
      .post(
        `${API}/financeiro/conciliacao/itens/${ITEM_CONC_ENTREGA_ID}/reconciliar`,
      )
      .set('Authorization', `Bearer ${tesoureiroToken}`)
      .send({})
      .expect(200);

    expect(res.body.dados.origem_tipo).toBe('entrega_pd');
    expect(res.body.dados.estado).toBe('reconciliado');
  });

  /** MCFC-T-INT-FIN-03 — validar lançamento + exportar TOC */
  it('validar lançamento e exportar TOC', async () => {
    const tesoureiroToken = await login(TESOUREIRO_EMAIL);

    const validar = await request(app.getHttpServer())
      .post(`${API}/financeiro/lancamentos/${LANC_PENDENTE_ID}/validar`)
      .set('Authorization', `Bearer ${tesoureiroToken}`)
      .expect(200);

    expect(validar.body.dados.estado_ciclo).toBe('confirmado');

    const exportar = await request(app.getHttpServer())
      .post(`${API}/financeiro/exportacoes/toc`)
      .set('Authorization', `Bearer ${tesoureiroToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .send({})
      .expect(202);

    expect(exportar.body.dados.ficheiro_tabular_url).toMatch(
      /\/uploads\/exports\/toc\//,
    );
    expect(exportar.body.dados.linhas).toBeGreaterThanOrEqual(1);
  });

  it('criar lançamento rejeita sentido incoerente com categoria', async () => {
    const tesoureiroToken = await login(TESOUREIRO_EMAIL);
    await request(app.getHttpServer())
      .post(`${API}/financeiro/lancamentos`)
      .set('Authorization', `Bearer ${tesoureiroToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .send({
        valor: '10.00',
        sentido: 'despesa',
        categoria_id: CATEGORIA_QUOTAS_ID,
        centro_custo_id: CENTRO_CLUBE_ID,
      })
      .expect(400);
  });
});
