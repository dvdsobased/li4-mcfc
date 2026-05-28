-- CreateEnum
CREATE TYPE "genero_escalao" AS ENUM ('masculino', 'feminino', 'misto');

-- CreateEnum
CREATE TYPE "discriminador_evento_campo" AS ENUM ('jogo', 'treino', 'outro');

-- CreateEnum
CREATE TYPE "estado_elegibilidade_atleta" AS ENUM ('experiencia', 'elegivel', 'ineligivel');

-- CreateTable
CREATE TABLE "modalidade" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "modalidade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "escalao" (
    "id" TEXT NOT NULL,
    "modalidade_id" TEXT NOT NULL,
    "nome_sub_n" TEXT NOT NULL,
    "nome_fpf" TEXT,
    "genero" "genero_escalao" NOT NULL DEFAULT 'masculino',
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "escalao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plantel" (
    "id" TEXT NOT NULL,
    "escalao_id" TEXT NOT NULL,
    "temporada_id" TEXT NOT NULL,
    "designacao" TEXT,

    CONSTRAINT "plantel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "atleta" (
    "id" TEXT NOT NULL,
    "pessoa_id" TEXT NOT NULL,
    "numero_licenca" TEXT,
    "posicao" TEXT,
    "pe" TEXT,
    "numero_camisola" INTEGER,

    CONSTRAINT "atleta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plantel_atleta" (
    "plantel_id" TEXT NOT NULL,
    "atleta_id" TEXT NOT NULL,
    "data_entrada" DATE,
    "estado_elegibilidade" "estado_elegibilidade_atleta" NOT NULL DEFAULT 'experiencia',

    CONSTRAINT "plantel_atleta_pkey" PRIMARY KEY ("plantel_id","atleta_id")
);

-- CreateTable
CREATE TABLE "tipo_evento_campo" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "campos_default" JSONB NOT NULL DEFAULT '{}',
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "tipo_evento_campo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evento_campo" (
    "id" TEXT NOT NULL,
    "plantel_id" TEXT NOT NULL,
    "temporada_id" TEXT NOT NULL,
    "tipo_evento_campo_id" TEXT NOT NULL,
    "discriminador" "discriminador_evento_campo" NOT NULL,
    "data_hora" TIMESTAMP(3) NOT NULL,
    "local" TEXT,
    "titulo" TEXT,
    "competicao" TEXT,
    "jornada" TEXT,
    "adversario" TEXT,
    "resultado" TEXT,
    "duracao_min" INTEGER,
    "foco" TEXT,

    CONSTRAINT "evento_campo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "presenca" (
    "id" TEXT NOT NULL,
    "evento_campo_id" TEXT NOT NULL,
    "atleta_id" TEXT NOT NULL,
    "temporada_id" TEXT NOT NULL,
    "presente" BOOLEAN NOT NULL DEFAULT true,
    "responsavel_id" TEXT,
    "registado_por_id" TEXT NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "presenca_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "plantel_escalao_id_temporada_id_key" ON "plantel"("escalao_id", "temporada_id");

-- CreateIndex
CREATE UNIQUE INDEX "atleta_pessoa_id_key" ON "atleta"("pessoa_id");

-- CreateIndex
CREATE UNIQUE INDEX "tipo_evento_campo_slug_key" ON "tipo_evento_campo"("slug");

-- CreateIndex
CREATE INDEX "evento_campo_plantel_id_data_hora_idx" ON "evento_campo"("plantel_id", "data_hora");

-- CreateIndex
CREATE UNIQUE INDEX "presenca_evento_campo_id_atleta_id_key" ON "presenca"("evento_campo_id", "atleta_id");

-- AddForeignKey
ALTER TABLE "escalao" ADD CONSTRAINT "escalao_modalidade_id_fkey" FOREIGN KEY ("modalidade_id") REFERENCES "modalidade"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plantel" ADD CONSTRAINT "plantel_escalao_id_fkey" FOREIGN KEY ("escalao_id") REFERENCES "escalao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plantel" ADD CONSTRAINT "plantel_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "atleta" ADD CONSTRAINT "atleta_pessoa_id_fkey" FOREIGN KEY ("pessoa_id") REFERENCES "pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plantel_atleta" ADD CONSTRAINT "plantel_atleta_plantel_id_fkey" FOREIGN KEY ("plantel_id") REFERENCES "plantel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plantel_atleta" ADD CONSTRAINT "plantel_atleta_atleta_id_fkey" FOREIGN KEY ("atleta_id") REFERENCES "atleta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evento_campo" ADD CONSTRAINT "evento_campo_plantel_id_fkey" FOREIGN KEY ("plantel_id") REFERENCES "plantel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evento_campo" ADD CONSTRAINT "evento_campo_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evento_campo" ADD CONSTRAINT "evento_campo_tipo_evento_campo_id_fkey" FOREIGN KEY ("tipo_evento_campo_id") REFERENCES "tipo_evento_campo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presenca" ADD CONSTRAINT "presenca_evento_campo_id_fkey" FOREIGN KEY ("evento_campo_id") REFERENCES "evento_campo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presenca" ADD CONSTRAINT "presenca_atleta_id_fkey" FOREIGN KEY ("atleta_id") REFERENCES "atleta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presenca" ADD CONSTRAINT "presenca_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presenca" ADD CONSTRAINT "presenca_responsavel_id_fkey" FOREIGN KEY ("responsavel_id") REFERENCES "utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presenca" ADD CONSTRAINT "presenca_registado_por_id_fkey" FOREIGN KEY ("registado_por_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
