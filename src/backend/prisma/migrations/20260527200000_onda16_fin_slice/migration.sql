-- CreateEnum
CREATE TYPE "tipo_regime_conta" AS ENUM ('socio', 'atleta_formacao', 'atleta_senior');

-- CreateEnum
CREATE TYPE "tipo_categoria_financeira" AS ENUM ('receita', 'despesa');

-- CreateEnum
CREATE TYPE "sentido_financeiro" AS ENUM ('receita', 'despesa');

-- CreateEnum
CREATE TYPE "origem_lancamento" AS ENUM ('pagamento', 'sessao_bar', 'entrega_pd', 'manual');

-- CreateEnum
CREATE TYPE "origem_conciliacao" AS ENUM ('entrega_pd', 'compromisso_mbway_bar', 'numerario_bar');

-- CreateEnum
CREATE TYPE "estado_conciliacao" AS ENUM ('pendente', 'reconciliado', 'divergencia');

-- CreateEnum
CREATE TYPE "estado_exportacao_toc" AS ENUM ('pendente', 'concluida', 'falha');

-- CreateTable
CREATE TABLE "categoria_financeira" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" "tipo_categoria_financeira" NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "categoria_financeira_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "centro_custo" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "centro_custo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estado_ciclo_pagamento" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "estado_ciclo_pagamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conta_corrente" (
    "id" TEXT NOT NULL,
    "pessoa_id" TEXT NOT NULL,
    "tipo_regime" "tipo_regime_conta" NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "conta_corrente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lancamento_financeiro" (
    "id" TEXT NOT NULL,
    "temporada_id" TEXT NOT NULL,
    "categoria_id" TEXT NOT NULL,
    "centro_custo_id" TEXT NOT NULL,
    "conta_corrente_id" TEXT,
    "estado_ciclo_id" TEXT NOT NULL,
    "montante" DECIMAL(12,2) NOT NULL,
    "sentido" "sentido_financeiro" NOT NULL,
    "data_movimento" DATE NOT NULL,
    "data_imputacao" DATE NOT NULL,
    "descricao" TEXT,
    "comprovativo_url" TEXT,
    "declaracao_honra" BOOLEAN NOT NULL DEFAULT false,
    "origem_tipo" "origem_lancamento",
    "origem_id" TEXT,
    "responsavel_id" TEXT,
    "registado_por_id" TEXT NOT NULL,
    "justificacao_retroativa" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lancamento_financeiro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "item_conciliacao" (
    "id" TEXT NOT NULL,
    "origem_tipo" "origem_conciliacao" NOT NULL,
    "origem_id" TEXT NOT NULL,
    "estado" "estado_conciliacao" NOT NULL DEFAULT 'pendente',
    "valor" DECIMAL(12,2) NOT NULL,
    "tesoureiro_id" TEXT,
    "nota_divergencia" TEXT,
    "conciliado_em" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "item_conciliacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exportacao_toc" (
    "id" TEXT NOT NULL,
    "temporada_id" TEXT NOT NULL,
    "periodo_inicio" DATE NOT NULL,
    "periodo_fim" DATE NOT NULL,
    "ficheiro_tabular_url" TEXT,
    "estado" "estado_exportacao_toc" NOT NULL DEFAULT 'pendente',
    "criado_por_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exportacao_toc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lembrete_devedor" (
    "id" TEXT NOT NULL,
    "conta_corrente_id" TEXT NOT NULL,
    "preview_apenas" BOOLEAN NOT NULL DEFAULT false,
    "mensagem" TEXT NOT NULL,
    "enviado_por_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lembrete_devedor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categoria_financeira_codigo_key" ON "categoria_financeira"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "centro_custo_slug_key" ON "centro_custo"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "estado_ciclo_pagamento_slug_key" ON "estado_ciclo_pagamento"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "conta_corrente_pessoa_id_key" ON "conta_corrente"("pessoa_id");

-- CreateIndex
CREATE INDEX "lancamento_financeiro_temporada_id_data_imputacao_idx" ON "lancamento_financeiro"("temporada_id", "data_imputacao");

-- CreateIndex
CREATE INDEX "lancamento_financeiro_origem_tipo_origem_id_idx" ON "lancamento_financeiro"("origem_tipo", "origem_id");

-- CreateIndex
CREATE INDEX "lancamento_financeiro_estado_ciclo_id_idx" ON "lancamento_financeiro"("estado_ciclo_id");

-- CreateIndex
CREATE INDEX "item_conciliacao_origem_tipo_origem_id_idx" ON "item_conciliacao"("origem_tipo", "origem_id");

-- CreateIndex
CREATE INDEX "item_conciliacao_estado_idx" ON "item_conciliacao"("estado");

-- AddForeignKey
ALTER TABLE "conta_corrente" ADD CONSTRAINT "conta_corrente_pessoa_id_fkey" FOREIGN KEY ("pessoa_id") REFERENCES "pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lancamento_financeiro" ADD CONSTRAINT "lancamento_financeiro_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lancamento_financeiro" ADD CONSTRAINT "lancamento_financeiro_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categoria_financeira"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lancamento_financeiro" ADD CONSTRAINT "lancamento_financeiro_centro_custo_id_fkey" FOREIGN KEY ("centro_custo_id") REFERENCES "centro_custo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lancamento_financeiro" ADD CONSTRAINT "lancamento_financeiro_conta_corrente_id_fkey" FOREIGN KEY ("conta_corrente_id") REFERENCES "conta_corrente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lancamento_financeiro" ADD CONSTRAINT "lancamento_financeiro_estado_ciclo_id_fkey" FOREIGN KEY ("estado_ciclo_id") REFERENCES "estado_ciclo_pagamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lancamento_financeiro" ADD CONSTRAINT "lancamento_financeiro_responsavel_id_fkey" FOREIGN KEY ("responsavel_id") REFERENCES "utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lancamento_financeiro" ADD CONSTRAINT "lancamento_financeiro_registado_por_id_fkey" FOREIGN KEY ("registado_por_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_conciliacao" ADD CONSTRAINT "item_conciliacao_tesoureiro_id_fkey" FOREIGN KEY ("tesoureiro_id") REFERENCES "utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exportacao_toc" ADD CONSTRAINT "exportacao_toc_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exportacao_toc" ADD CONSTRAINT "exportacao_toc_criado_por_id_fkey" FOREIGN KEY ("criado_por_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lembrete_devedor" ADD CONSTRAINT "lembrete_devedor_conta_corrente_id_fkey" FOREIGN KEY ("conta_corrente_id") REFERENCES "conta_corrente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lembrete_devedor" ADD CONSTRAINT "lembrete_devedor_enviado_por_id_fkey" FOREIGN KEY ("enviado_por_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
