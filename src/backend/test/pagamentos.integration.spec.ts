/**
 * MCFC-T-INT-PAG-01, MCFC-T-INT-PAG-02, MCFC-T-INT-PAG-03,
 * MCFC-T-INT-PAG-05, MCFC-T-INT-PAG-06
 * @see docs/etapa2/17.estrategia-testes.md §4
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const API = '/api/v1';
const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const CONTEXTO_PAG_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const PAGADOR_SOCIO_ID = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
const PAGAMENTO_PENDENTE_1 = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const PAGAMENTO_PENDENTE_2 = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const TESOUREIRO_EMAIL = 'tesoureiro@mcfc.demo';
const TREINADOR_EMAIL = 'treinador@mcfc.demo';
const PD_EMAIL = 'pd@mcfc.demo';

/** PNG 1x1 mínimo válido */
const PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

describe('Pagamentos (integração)', () => {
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

  async function definirContextoPagamento(accessToken: string) {
    await request(app.getHttpServer())
      .put(`${API}/auth/contexto-activo`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        temporada_id: TEMPORADA_ID,
        contexto_pagamento_id: CONTEXTO_PAG_ID,
      })
      .expect(200);
  }

  function contextoHeader() {
    return encodeURIComponent(
      JSON.stringify({
        temporada_id: TEMPORADA_ID,
        contexto_pagamento_id: CONTEXTO_PAG_ID,
      }),
    );
  }

  /** MCFC-T-INT-PAG-01 */
  it('validar: 403 treinador, 200 tesoureiro com contexto PAG', async () => {
    const treinadorToken = await login(TREINADOR_EMAIL);
    await definirContextoPagamento(treinadorToken);

    const forbidden = await request(app.getHttpServer())
      .post(`${API}/pagamentos/${PAGAMENTO_PENDENTE_1}/validar`)
      .set('Authorization', `Bearer ${treinadorToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .expect(403);

    expect(forbidden.body.sucesso).toBe(false);
    expect(forbidden.body.erro.codigo).toBe('FORBIDDEN');

    const tesoureiroToken = await login(TESOUREIRO_EMAIL);
    await definirContextoPagamento(tesoureiroToken);

    const ok = await request(app.getHttpServer())
      .post(`${API}/pagamentos/${PAGAMENTO_PENDENTE_1}/validar`)
      .set('Authorization', `Bearer ${tesoureiroToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .expect(200);

    expect(ok.body.sucesso).toBe(true);
    expect(ok.body.dados.estado).toBe('validado');
  });

  /** MCFC-T-INT-PAG-02 */
  it('criar pagamento: 403 treinador, 201 PD com contexto', async () => {
    const treinadorToken = await login(TREINADOR_EMAIL);
    await definirContextoPagamento(treinadorToken);

    await request(app.getHttpServer())
      .post(`${API}/pagamentos`)
      .set('Authorization', `Bearer ${treinadorToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .send({
        contexto_pagamento_id: CONTEXTO_PAG_ID,
        pagador_pessoa_id: PAGADOR_SOCIO_ID,
        valor: '20.00',
        canal: 'mbway',
        periodo_referencia: 'INT-PAG-02',
      })
      .expect(403);

    const pdToken = await login(PD_EMAIL);
    await definirContextoPagamento(pdToken);

    const created = await request(app.getHttpServer())
      .post(`${API}/pagamentos`)
      .set('Authorization', `Bearer ${pdToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .send({
        contexto_pagamento_id: CONTEXTO_PAG_ID,
        pagador_pessoa_id: PAGADOR_SOCIO_ID,
        valor: '20.00',
        canal: 'mbway',
        periodo_referencia: 'INT-PAG-02',
      })
      .expect(201);

    expect(created.body.sucesso).toBe(true);
    expect(created.body.dados.estado).toBe('aguarda_validacao');
    expect(created.body.dados.valor).toBe('20');
  });

  /** MCFC-T-INT-PAG-03 */
  it('comprovativo: rejeita magic bytes inválidos, aceita PNG', async () => {
    const pdToken = await login(PD_EMAIL);
    await definirContextoPagamento(pdToken);

    const created = await request(app.getHttpServer())
      .post(`${API}/pagamentos`)
      .set('Authorization', `Bearer ${pdToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .send({
        contexto_pagamento_id: CONTEXTO_PAG_ID,
        pagador_pessoa_id: PAGADOR_SOCIO_ID,
        valor: '12.50',
        canal: 'mbway',
        periodo_referencia: 'INT-PAG-03',
      })
      .expect(201);

    const pagamentoId = created.body.dados.id as string;

    await request(app.getHttpServer())
      .post(`${API}/pagamentos/${pagamentoId}/comprovativo`)
      .set('Authorization', `Bearer ${pdToken}`)
      .attach('file', Buffer.from('not-an-image'), {
        filename: 'fake.jpg',
        contentType: 'image/jpeg',
      })
      .expect(400);

    const ok = await request(app.getHttpServer())
      .post(`${API}/pagamentos/${pagamentoId}/comprovativo`)
      .set('Authorization', `Bearer ${pdToken}`)
      .attach('file', PNG_BUFFER, {
        filename: 'comprovativo.png',
        contentType: 'image/png',
      })
      .expect(200);

    expect(ok.body.dados.comprovativo_url).toMatch(/^\/uploads\/comprovativos\//);
  });

  /** MCFC-T-INT-PAG-05 */
  it('rejeitar persiste motivo_rejeicao', async () => {
    const tesoureiroToken = await login(TESOUREIRO_EMAIL);
    await definirContextoPagamento(tesoureiroToken);

    const motivo = 'Comprovativo ilegível — teste INT-PAG-05';

    const res = await request(app.getHttpServer())
      .post(`${API}/pagamentos/${PAGAMENTO_PENDENTE_2}/rejeitar`)
      .set('Authorization', `Bearer ${tesoureiroToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .send({ motivo })
      .expect(200);

    expect(res.body.sucesso).toBe(true);
    expect(res.body.dados.estado).toBe('rejeitado');
    expect(res.body.dados.motivo_rejeicao).toBe(motivo);
  });

  /** MCFC-T-INT-PAG-06 */
  it('entrega PD: criar e fechar com pagamentos validados', async () => {
    const pdToken = await login(PD_EMAIL);
    await definirContextoPagamento(pdToken);

    const created = await request(app.getHttpServer())
      .post(`${API}/pagamentos`)
      .set('Authorization', `Bearer ${pdToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .send({
        contexto_pagamento_id: CONTEXTO_PAG_ID,
        pagador_pessoa_id: PAGADOR_SOCIO_ID,
        valor: '9.99',
        canal: 'numerario',
        periodo_referencia: 'INT-PAG-06',
      })
      .expect(201);

    const pagamentoId = created.body.dados.id as string;

    const tesoureiroToken = await login(TESOUREIRO_EMAIL);
    await definirContextoPagamento(tesoureiroToken);

    await request(app.getHttpServer())
      .post(`${API}/pagamentos/${pagamentoId}/validar`)
      .set('Authorization', `Bearer ${tesoureiroToken}`)
      .set('X-MCFC-Contexto', contextoHeader())
      .expect(200);

    const entrega = await request(app.getHttpServer())
      .post(`${API}/pagamentos/entregas`)
      .set('Authorization', `Bearer ${pdToken}`)
      .send({ pagamento_ids: [pagamentoId] })
      .expect(201);

    expect(entrega.body.dados.estado).toBe('aberta');
    expect(entrega.body.dados.pagamento_ids).toContain(pagamentoId);

    const fechada = await request(app.getHttpServer())
      .post(`${API}/pagamentos/entregas/${entrega.body.dados.id}/fechar`)
      .set('Authorization', `Bearer ${pdToken}`)
      .expect(200);

    expect(fechada.body.dados.estado).toBe('entregue');
    expect(fechada.body.dados.data_fecho).toBeTruthy();
  });
});
