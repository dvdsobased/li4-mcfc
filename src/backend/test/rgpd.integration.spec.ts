/**
 * MCFC-T-INT-RGP-01, MCFC-T-INT-RGP-02
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

const API = '/api/v1';
const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PAGADOR_SOCIO_ID = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';

describe('RGPD (integração)', () => {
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

  function ctxHeader() {
    return encodeURIComponent(
      JSON.stringify({ temporada_id: TEMPORADA_ID, global: true }),
    );
  }

  /** MCFC-T-INT-RGP-01 */
  it('pedido portabilidade gera exportação ZIP concluída', async () => {
    const token = await login('presidente@mcfc.demo');

    const criar = await request(app.getHttpServer())
      .post(`${API}/privacidade/pedido`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .send({
        tipo: 'portabilidade',
        pessoa_id: PAGADOR_SOCIO_ID,
        descricao: 'Teste INT-RGP-01',
      })
      .expect(201);

    const exportacaoId = criar.body.dados.exportacao_id as string;
    expect(exportacaoId).toBeDefined();

    let estado = 'pendente';
    let ficheiro: string | null = null;
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 100));
      const get = await request(app.getHttpServer())
        .get(`${API}/privacidade/exportacoes/${exportacaoId}`)
        .set('Authorization', `Bearer ${token}`)
        .set('X-MCFC-Contexto', ctxHeader())
        .expect(200);
      estado = get.body.dados.estado;
      ficheiro = get.body.dados.ficheiro_zip_url;
      if (estado === 'concluida' || estado === 'erro') break;
    }

    expect(estado).toBe('concluida');
    expect(ficheiro).toMatch(/\/uploads\/exports\/rgpd\//);
  });

  /** MCFC-T-INT-RGP-02 */
  it('execução de retenção regista ExecucaoRetencao', async () => {
    const token = await login('presidente@mcfc.demo');
    const antes = await prisma.execucaoRetencao.count();

    const exec = await request(app.getHttpServer())
      .post(`${API}/privacidade/retencao/executar`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-MCFC-Contexto', ctxHeader())
      .expect(201);

    expect(exec.body.sucesso).toBe(true);
    expect(exec.body.dados.execucao_id).toBeDefined();

    const depois = await prisma.execucaoRetencao.count();
    expect(depois).toBeGreaterThan(antes);

    const politicas = await prisma.politicaRetencao.count({ where: { activo: true } });
    expect(politicas).toBeGreaterThanOrEqual(8);
  });
});
