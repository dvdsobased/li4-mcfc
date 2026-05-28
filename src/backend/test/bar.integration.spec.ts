/**
 * MCFC-T-INT-BAR-01, MCFC-T-INT-BAR-02, MCFC-T-INT-BAR-03
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

const API = '/api/v1';
const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const EVENTO_JOGO_ID = '66666666-6666-4666-8666-666666666666';
const OPERADOR_EMAIL = 'operador@mcfc.demo';
const OPERADOR_JUNIOR_EMAIL = 'operador-junior@mcfc.demo';
const TESOUREIRO_EMAIL = 'tesoureiro@mcfc.demo';
const TREINADOR_EMAIL = 'treinador@mcfc.demo';

describe('Bar (integração)', () => {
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

    const prisma = app.get(PrismaService);
    await prisma.sessaoBar.updateMany({
      where: { encerrada: false },
      data: { encerrada: true, fechadaEm: new Date() },
    });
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

  /** MCFC-T-INT-BAR-01 — abrir sessão: 403 sem pool, 201 operador */
  it('abrir sessão: 403 treinador, 201 operador bar', async () => {
    const treinadorToken = await login(TREINADOR_EMAIL);
    await request(app.getHttpServer())
      .post(`${API}/bar/sessoes`)
      .set('Authorization', `Bearer ${treinadorToken}`)
      .send({ fundo_maneio: '50.00', evento_campo_id: EVENTO_JOGO_ID })
      .expect(403);

    const operadorToken = await login(OPERADOR_EMAIL);
    const criada = await request(app.getHttpServer())
      .post(`${API}/bar/sessoes`)
      .set('Authorization', `Bearer ${operadorToken}`)
      .send({ fundo_maneio: '50.00', evento_campo_id: EVENTO_JOGO_ID })
      .expect(201);

    expect(criada.body.sucesso).toBe(true);
    expect(criada.body.dados.estado).toBe('aberta');
    expect(criada.body.dados.fundo_maneio).toBe('50.00');

    const sessaoId = criada.body.dados.id as string;
    await request(app.getHttpServer())
      .post(`${API}/bar/sessoes/${sessaoId}/fechar`)
      .set('Authorization', `Bearer ${operadorToken}`)
      .send({ numerario_caixa: '50.00' })
      .expect(201);
  });

  /** MCFC-T-INT-BAR-02 — fechar: 403 junior, 200 veterano */
  it('fechar sessão: 403 operador junior, 200 veterano + fila FIN', async () => {
    const operadorToken = await login(OPERADOR_EMAIL);
    const sessao = await request(app.getHttpServer())
      .post(`${API}/bar/sessoes`)
      .set('Authorization', `Bearer ${operadorToken}`)
      .send({ fundo_maneio: '40.00', evento_campo_id: EVENTO_JOGO_ID })
      .expect(201);

    const sessaoId = sessao.body.dados.id as string;

    await request(app.getHttpServer())
      .post(`${API}/bar/sessoes/${sessaoId}/despesas`)
      .set('Authorization', `Bearer ${operadorToken}`)
      .send({
        categoria_slug: 'aprovisionamento',
        valor: '10.00',
        descricao: 'gelo',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`${API}/bar/sessoes/${sessaoId}/mbway`)
      .set('Authorization', `Bearer ${operadorToken}`)
      .send({ telemovel: '+351912000000', valor: '25.00' })
      .expect(201);

    const juniorToken = await login(OPERADOR_JUNIOR_EMAIL);
    await request(app.getHttpServer())
      .post(`${API}/bar/sessoes/${sessaoId}/fechar`)
      .set('Authorization', `Bearer ${juniorToken}`)
      .send({ numerario_caixa: '50.00' })
      .expect(403);

    const fechada = await request(app.getHttpServer())
      .post(`${API}/bar/sessoes/${sessaoId}/fechar`)
      .set('Authorization', `Bearer ${operadorToken}`)
      .send({ numerario_caixa: '100.00' })
      .expect(201);

    expect(fechada.body.dados.estado).toBe('fechada');
    expect(fechada.body.dados.lucro).toBe('75.00');

    const tesoureiroToken = await login(TESOUREIRO_EMAIL);
    const fila = await request(app.getHttpServer())
      .get(`${API}/financeiro/conciliacao/itens?estado=pendente`)
      .set('Authorization', `Bearer ${tesoureiroToken}`)
      .expect(200);

    const origens = fila.body.dados.map(
      (i: { origem_tipo: string }) => i.origem_tipo,
    );
    expect(origens).toContain('numerario_bar');
    expect(origens).toContain('compromisso_mbway_bar');
  });

  /** MCFC-T-INT-BAR-03 — listar sessões do operador */
  it('lista sessões do operador autenticado', async () => {
    const operadorToken = await login(OPERADOR_EMAIL);
    const lista = await request(app.getHttpServer())
      .get(`${API}/bar/sessoes`)
      .set('Authorization', `Bearer ${operadorToken}`)
      .expect(200);

    expect(lista.body.sucesso).toBe(true);
    expect(Array.isArray(lista.body.dados)).toBe(true);
    expect(lista.body.dados.length).toBeGreaterThan(0);
  });
});
