/**
 * MCFC-T-INT-TRN-01, MCFC-T-INT-TRN-02
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';

const API = '/api/v1';
const TREINADOR_EMAIL = 'treinador@mcfc.demo';
const EVENTO_TREINO_ID = '77777777-7777-4777-8777-777777777777';
const TIPO_SIT_OFENSIVA_ID = 'd0000001-0000-4000-8000-000000000001';

describe('Tático & Treino (integração)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tipoSituacaoId: string;
  let categoriaId: string;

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

    const sit = await prisma.tipoSituacaoTatica.findFirst({
      where: { slug: 'organizacao_ofensiva' },
    });
    tipoSituacaoId = sit?.id ?? TIPO_SIT_OFENSIVA_ID;
    const cat = await prisma.categoriaExercicio.findFirst({
      where: { slug: 'aquecimento' },
    });
    categoriaId = cat!.id;
  });

  afterAll(async () => {
    await app.close();
  });

  async function login(): Promise<string> {
    const solicitar = await request(app.getHttpServer())
      .post(`${API}/auth/magic-link/solicitar`)
      .send({ email: TREINADOR_EMAIL })
      .expect(202);
    const token = solicitar.body.dados?.dev_token as string;
    const verificar = await request(app.getHttpServer())
      .post(`${API}/auth/magic-link/verificar`)
      .send({ token })
      .expect(200);
    return verificar.body.dados.access_token as string;
  }

  const payloadMinimo = {
    versao_schema: 1,
    pecas: [
      {
        id: 'p1',
        tipo_slug: 'jogador_proprio',
        pos_x: 50,
        pos_y: 50,
        rotacao: 0,
      },
    ],
    setas: [],
    anotacoes: [],
  };

  /** MCFC-T-INT-TRN-01 */
  it('CRUD esquema tático com payload JSONB', async () => {
    const token = await login();

    const criar = await request(app.getHttpServer())
      .post(`${API}/tatica/esquemas`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Saída de bola teste',
        tipo_situacao_id: tipoSituacaoId,
        payload: payloadMinimo,
      })
      .expect(201);

    const id = criar.body.dados.id as string;
    expect(criar.body.dados.titulo).toBe('Saída de bola teste');

    await request(app.getHttpServer())
      .get(`${API}/tatica/esquemas/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await request(app.getHttpServer())
      .patch(`${API}/tatica/esquemas/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: 'Saída actualizada' })
      .expect(200);

    await request(app.getHttpServer())
      .delete(`${API}/tatica/esquemas/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });

  /** MCFC-T-INT-TRN-02 */
  it('anexa exercício a evento de treino', async () => {
    const token = await login();

    const ex = await request(app.getHttpServer())
      .post(`${API}/tatica/exercicios`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Rondo 4v2',
        categoria_id: categoriaId,
        duracao_min: 12,
        payload: payloadMinimo,
      })
      .expect(201);

    const exercicioId = ex.body.dados.id as string;

    await prisma.exercicioEvento.deleteMany({
      where: { eventoCampoId: EVENTO_TREINO_ID },
    });

    const anexar = await request(app.getHttpServer())
      .post(`${API}/campo/eventos/${EVENTO_TREINO_ID}/exercicios`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        exercicios: [{ exercicio_id: exercicioId, posicao_sessao: 1 }],
      })
      .expect(201);

    expect(anexar.body.dados.length).toBe(1);
    expect(anexar.body.dados[0].exercicio_id).toBe(exercicioId);

    await request(app.getHttpServer())
      .delete(`${API}/campo/eventos/${EVENTO_TREINO_ID}/exercicios/${exercicioId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });
});
