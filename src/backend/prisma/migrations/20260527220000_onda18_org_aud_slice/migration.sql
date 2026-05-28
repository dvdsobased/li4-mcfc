-- CreateEnum
CREATE TYPE "politica_rollover" AS ENUM ('HERDAR', 'COPIAR', 'RESETAR', 'NAO_APLICAR');

-- CreateEnum
CREATE TYPE "tipo_delegacao" AS ENUM ('GERAL', 'TREINO');

-- AlterTable
ALTER TABLE "atribuicao_papel" ADD COLUMN "area_id" TEXT;

-- CreateTable
CREATE TABLE "area_responsabilidade" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "responsavel_utilizador_id" TEXT,

    CONSTRAINT "area_responsabilidade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delegacao" (
    "id" TEXT NOT NULL,
    "tipo" "tipo_delegacao" NOT NULL,
    "concedente_id" TEXT NOT NULL,
    "beneficiario_id" TEXT NOT NULL,
    "escalao_id" TEXT,
    "scope" JSONB NOT NULL DEFAULT '{}',
    "valid_until" DATE,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "delegacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delegacao_permissao" (
    "delegacao_id" TEXT NOT NULL,
    "permissao_id" TEXT NOT NULL,

    CONSTRAINT "delegacao_permissao_pkey" PRIMARY KEY ("delegacao_id","permissao_id")
);

-- CreateTable
CREATE TABLE "operador_bar" (
    "id" TEXT NOT NULL,
    "utilizador_id" TEXT NOT NULL,
    "veterano" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "operador_bar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "politica_rollover_dominio" (
    "id" TEXT NOT NULL,
    "dominio" TEXT NOT NULL,
    "politica_default" "politica_rollover" NOT NULL,
    "permite_override_abertura" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "politica_rollover_dominio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evento_auditoria" (
    "id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actor_id" TEXT NOT NULL,
    "tipo_evento" TEXT NOT NULL,
    "entidade_alvo" TEXT NOT NULL,
    "id_alvo" TEXT NOT NULL,
    "temporada_id" TEXT,
    "payload_json" JSONB NOT NULL DEFAULT '{}',
    "correlacao_id" TEXT,
    "ip_origem" TEXT,

    CONSTRAINT "evento_auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "abertura_temporada_simulacao" (
    "id" TEXT NOT NULL,
    "actor_id" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "consumida" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "abertura_temporada_simulacao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "operador_bar_utilizador_id_key" ON "operador_bar"("utilizador_id");

-- CreateIndex
CREATE UNIQUE INDEX "politica_rollover_dominio_dominio_key" ON "politica_rollover_dominio"("dominio");

-- CreateIndex
CREATE INDEX "delegacao_beneficiario_id_activa_idx" ON "delegacao"("beneficiario_id", "activa");

-- CreateIndex
CREATE INDEX "evento_auditoria_timestamp_idx" ON "evento_auditoria"("timestamp" DESC);

-- CreateIndex
CREATE INDEX "evento_auditoria_tipo_evento_idx" ON "evento_auditoria"("tipo_evento");

-- CreateIndex
CREATE INDEX "evento_auditoria_actor_id_idx" ON "evento_auditoria"("actor_id");

-- CreateIndex
CREATE INDEX "evento_auditoria_entidade_alvo_id_alvo_idx" ON "evento_auditoria"("entidade_alvo", "id_alvo");

-- CreateIndex
CREATE INDEX "abertura_temporada_simulacao_actor_id_consumida_idx" ON "abertura_temporada_simulacao"("actor_id", "consumida");

-- AddForeignKey
ALTER TABLE "atribuicao_papel" ADD CONSTRAINT "atribuicao_papel_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "area_responsabilidade"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "area_responsabilidade" ADD CONSTRAINT "area_responsabilidade_responsavel_utilizador_id_fkey" FOREIGN KEY ("responsavel_utilizador_id") REFERENCES "utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delegacao" ADD CONSTRAINT "delegacao_concedente_id_fkey" FOREIGN KEY ("concedente_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delegacao" ADD CONSTRAINT "delegacao_beneficiario_id_fkey" FOREIGN KEY ("beneficiario_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delegacao" ADD CONSTRAINT "delegacao_escalao_id_fkey" FOREIGN KEY ("escalao_id") REFERENCES "escalao"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delegacao_permissao" ADD CONSTRAINT "delegacao_permissao_delegacao_id_fkey" FOREIGN KEY ("delegacao_id") REFERENCES "delegacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delegacao_permissao" ADD CONSTRAINT "delegacao_permissao_permissao_id_fkey" FOREIGN KEY ("permissao_id") REFERENCES "permissao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operador_bar" ADD CONSTRAINT "operador_bar_utilizador_id_fkey" FOREIGN KEY ("utilizador_id") REFERENCES "utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evento_auditoria" ADD CONSTRAINT "evento_auditoria_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evento_auditoria" ADD CONSTRAINT "evento_auditoria_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE SET NULL ON UPDATE CASCADE;
