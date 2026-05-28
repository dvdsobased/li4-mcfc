/**
 * MCFC-T-INT-ORG-01/02, MCFC-T-INT-AUD-01
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

const API = '/api/v1';
const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PRESIDENTE_EMAIL = 'presidente@mcfc.demo';
const TREINADOR_EMAIL = 'treinador@mcfc.demo';

describe('Organização e auditoria (integração)', () => {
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

  function ctxHeader(temporadaId = TEMPORADA_ID, global = true) {
    return encodeURIComponent(JSON.stringify({ temporada_id: temporadaId, global }));
  }

  /** MCFC-T-INT-ORG-01 */
  it('atribuir papel activa capability no utilizador', async () => {
    const token = await login(PRESIDENTE_EMAIL);

    const socio = await prisma.utilizador.findUniqueOrThrow({
      where: { email: 'socio@mcfc.demo' },
    });

    const papelTreinador = await prisma.papel.findUniqueOrThrow({
      where: { slug: 'treinador' },
    });
    await prisma.atribuicaoPapel.deleteMany({
      where: { utilizadorId: socio.id, papelId: papelTreinador.id },
    });

    const hoje = new Date().toISOString().slice(0, 10);
    const criar = await request(app.getHttpServer())
      .post(`${API}/organizacao/atribuicoes`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .send({
        utilizador_id: socio.id,
        papel_slug: 'treinador',
        temporada_id: TEMPORADA_ID,
        data_inicio: hoje,
        scopes: { escalao_id: '22222222-2222-4222-8222-222222222222' },
      })
      .expect(201);

    expect(criar.body.sucesso).toBe(true);
    expect(criar.body.dados.id).toBeDefined();

    const sessao = await request(app.getHttpServer())
      .get(`${API}/auth/sessao`)
      .set('Authorization', `Bearer ${await login('socio@mcfc.demo')}`)
      .set(
        'X-MCFC-Contexto',
        ctxHeader(TEMPORADA_ID, false),
      )
      .expect(200);

    expect(sessao.body.dados.capabilities).toContain('campo.evento.listar');
  });

  /** MCFC-T-INT-ORG-02 */
  it('tesoureiro sem org.visao.global recebe 403 na visão global', async () => {
    const token = await login('tesoureiro@mcfc.demo');
    await request(app.getHttpServer())
      .get(`${API}/organizacao/visao-global`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .expect(403);
  });

  /** MCFC-T-INT-AUD-01 */
  it('lista eventos de auditoria após atribuição', async () => {
    const token = await login(PRESIDENTE_EMAIL);
    const lista = await request(app.getHttpServer())
      .get(`${API}/admin/auditoria?tipo_evento=org.papel.atribuir&limite=10`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .expect(200);

    expect(lista.body.sucesso).toBe(true);
    expect(Array.isArray(lista.body.dados)).toBe(true);
    expect(lista.body.dados.length).toBeGreaterThan(0);
  });

  it('abertura temporada exige dry-run antes de executar', async () => {
    const token = await login(PRESIDENTE_EMAIL);
    await request(app.getHttpServer())
      .post(`${API}/temporadas/abrir`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .send({
        nome: '2026/2027',
        data_inicio: '2026-07-01',
      })
      .expect(400);

    const dry = await request(app.getHttpServer())
      .post(`${API}/temporadas/abrir/dry-run`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .send({
        nome: '2026/2027',
        data_inicio: '2026-07-01',
      })
      .expect(200);

    expect(dry.body.dados.simulacao_id).toBeDefined();
  });

  it('presidente obtém visão global com KPIs', async () => {
    const token = await login(PRESIDENTE_EMAIL);
    const res = await request(app.getHttpServer())
      .get(`${API}/organizacao/visao-global`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .expect(200);

    expect(res.body.dados.kpis).toBeDefined();
    expect(res.body.dados.temporada.id).toBe(TEMPORADA_ID);
  });
});
