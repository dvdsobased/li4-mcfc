/**
 * MCFC-T-INT-OPC-01
 * @see docs/etapa2/17.estrategia-testes.md §4
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const API = '/api/v1';
const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const ESCALAO_ID = '22222222-2222-4222-8222-222222222222';
const EVENTO_JOGO_ID = '66666666-6666-4666-8666-666666666666';
const ATLETA_1 = 'a0000001-0000-4000-8000-000000000001';
const TREINADOR_EMAIL = 'treinador@mcfc.demo';
const PRESIDENTE_EMAIL = 'presidente@mcfc.demo';
const ENCARREGADO_EMAIL = 'encarregado@mcfc.demo';
const FORMACAO_EMAIL = 'formacao@mcfc.demo';
const ESCALAO_SUB17_ID = '88888888-8888-4888-8888-888888888888';

describe('Campo (integração)', () => {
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
    expect(token).toBeDefined();

    const verificar = await request(app.getHttpServer())
      .post(`${API}/auth/magic-link/verificar`)
      .send({ token })
      .expect(200);

    return verificar.body.dados.access_token as string;
  }

  function contextoCampoHeader() {
    return encodeURIComponent(
      JSON.stringify({
        temporada_id: TEMPORADA_ID,
        escalao_id: ESCALAO_ID,
      }),
    );
  }

  async function definirContextoCampo(accessToken: string) {
    await request(app.getHttpServer())
      .put(`${API}/auth/contexto-activo`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        temporada_id: TEMPORADA_ID,
        escalao_id: ESCALAO_ID,
      })
      .expect(200);
  }

  /** MCFC-T-INT-OPC-01 */
  it('eventos e presenças: 403 sem capability, 200 treinador', async () => {
    const presidenteToken = await login(PRESIDENTE_EMAIL);
    await definirContextoCampo(presidenteToken);

    const forbidden = await request(app.getHttpServer())
      .get(`${API}/campo/eventos`)
      .set('Authorization', `Bearer ${presidenteToken}`)
      .set('X-MCFC-Contexto', contextoCampoHeader())
      .expect(403);

    expect(forbidden.body.sucesso).toBe(false);
    expect(forbidden.body.erro.codigo).toBe('FORBIDDEN');

    const treinadorToken = await login(TREINADOR_EMAIL);
    await definirContextoCampo(treinadorToken);

    const lista = await request(app.getHttpServer())
      .get(`${API}/campo/eventos`)
      .set('Authorization', `Bearer ${treinadorToken}`)
      .set('X-MCFC-Contexto', contextoCampoHeader())
      .expect(200);

    expect(lista.body.sucesso).toBe(true);
    expect(Array.isArray(lista.body.dados)).toBe(true);
    expect(lista.body.dados.length).toBeGreaterThanOrEqual(1);

    const put = await request(app.getHttpServer())
      .put(`${API}/campo/eventos/${EVENTO_JOGO_ID}/presencas`)
      .set('Authorization', `Bearer ${treinadorToken}`)
      .set('X-MCFC-Contexto', contextoCampoHeader())
      .send({
        presencas: [{ atleta_id: ATLETA_1, presente: true }],
      })
      .expect(200);

    expect(put.body.sucesso).toBe(true);
    const linha = put.body.dados.presencas.find(
      (p: { atleta_id: string }) => p.atleta_id === ATLETA_1,
    );
    expect(linha?.presente).toBe(true);
  });

  /** MCFC-T-INT-OPC-02 */
  it('convocatória: treinador publica, presidente 403', async () => {
    const presidenteToken = await login(PRESIDENTE_EMAIL);
    await definirContextoCampo(presidenteToken);

    await request(app.getHttpServer())
      .put(`${API}/campo/eventos/${EVENTO_JOGO_ID}/convocatoria`)
      .set('Authorization', `Bearer ${presidenteToken}`)
      .set('X-MCFC-Contexto', contextoCampoHeader())
      .send({
        estado: 'publicada',
        atleta_ids: [ATLETA_1],
        mensagem: 'Levem chuva.',
      })
      .expect(403);

    const treinadorToken = await login(TREINADOR_EMAIL);
    await definirContextoCampo(treinadorToken);

    const put = await request(app.getHttpServer())
      .put(`${API}/campo/eventos/${EVENTO_JOGO_ID}/convocatoria`)
      .set('Authorization', `Bearer ${treinadorToken}`)
      .set('X-MCFC-Contexto', contextoCampoHeader())
      .send({
        estado: 'publicada',
        atleta_ids: [ATLETA_1, 'a0000002-0000-4000-8000-000000000002'],
        mensagem: 'Levem chuva.',
      })
      .expect(200);

    expect(put.body.dados.estado).toBe('publicada');
    expect(put.body.dados.resumo.convocados).toBe(2);

    const get = await request(app.getHttpServer())
      .get(`${API}/campo/eventos/${EVENTO_JOGO_ID}/convocatoria`)
      .set('Authorization', `Bearer ${treinadorToken}`)
      .set('X-MCFC-Contexto', contextoCampoHeader())
      .expect(200);

    expect(get.body.dados.itens.find((i: { atleta_id: string }) => i.atleta_id === ATLETA_1)?.convocado).toBe(true);
  });

  /** MCFC-T-INT-OPC-03 */
  it('confirmações EE: disponível após publicação', async () => {
    const treinadorToken = await login(TREINADOR_EMAIL);
    await definirContextoCampo(treinadorToken);

    await request(app.getHttpServer())
      .put(`${API}/campo/eventos/${EVENTO_JOGO_ID}/convocatoria`)
      .set('Authorization', `Bearer ${treinadorToken}`)
      .set('X-MCFC-Contexto', contextoCampoHeader())
      .send({
        estado: 'publicada',
        atleta_ids: [ATLETA_1],
      })
      .expect(200);

    const encToken = await login(ENCARREGADO_EMAIL);
    await definirContextoCampo(encToken);

    const patch = await request(app.getHttpServer())
      .patch(`${API}/campo/eventos/${EVENTO_JOGO_ID}/confirmacoes`)
      .set('Authorization', `Bearer ${encToken}`)
      .set('X-MCFC-Contexto', contextoCampoHeader())
      .send({
        atleta_id: ATLETA_1,
        confirmacao: 'disponivel',
      })
      .expect(200);

    const item = patch.body.dados.itens.find(
      (i: { atleta_id: string }) => i.atleta_id === ATLETA_1,
    );
    expect(item?.confirmacao).toBe('disponivel');
  });

  /** MCFC-T-INT-OPC-05 */
  it('transições escalão: dry-run e executar', async () => {
    const formacaoToken = await login(FORMACAO_EMAIL);
    await request(app.getHttpServer())
      .put(`${API}/auth/contexto-activo`)
      .set('Authorization', `Bearer ${formacaoToken}`)
      .send({
        temporada_id: TEMPORADA_ID,
        global: true,
      })
      .expect(200);

    const dry = await request(app.getHttpServer())
      .post(`${API}/campo/transicoes`)
      .set('Authorization', `Bearer ${formacaoToken}`)
      .set(
        'X-MCFC-Contexto',
        encodeURIComponent(
          JSON.stringify({ temporada_id: TEMPORADA_ID, global: true }),
        ),
      )
      .send({
        escalao_destino_id: ESCALAO_SUB17_ID,
        atleta_ids: ['a0000002-0000-4000-8000-000000000002'],
        dry_run: true,
      })
      .expect(201);

    expect(dry.body.dados.dry_run).toBe(true);
    expect(dry.body.dados.movimentos.length).toBeGreaterThanOrEqual(1);

    await request(app.getHttpServer())
      .post(`${API}/campo/transicoes`)
      .set('Authorization', `Bearer ${formacaoToken}`)
      .set(
        'X-MCFC-Contexto',
        encodeURIComponent(
          JSON.stringify({ temporada_id: TEMPORADA_ID, global: true }),
        ),
      )
      .send({
        escalao_destino_id: ESCALAO_SUB17_ID,
        atleta_ids: ['a0000002-0000-4000-8000-000000000002'],
        dry_run: false,
      })
      .expect(201);

    const relatorio = await request(app.getHttpServer())
      .get(`${API}/campo/escaloes/${ESCALAO_ID}/relatorio`)
      .set('Authorization', `Bearer ${formacaoToken}`)
      .set(
        'X-MCFC-Contexto',
        encodeURIComponent(
          JSON.stringify({ temporada_id: TEMPORADA_ID, global: true }),
        ),
      )
      .expect(200);

    expect(relatorio.body.dados.totais.atletas).toBeGreaterThanOrEqual(1);
  });
});
