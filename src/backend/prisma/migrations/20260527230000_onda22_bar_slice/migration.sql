-- CreateEnum
CREATE TYPE "estado_compromisso_mbway_bar" AS ENUM ('pendente_transferencia', 'transferencia_registada', 'reconciliado');

-- CreateEnum
CREATE TYPE "estado_numerario_bar" AS ENUM ('espera_recolha', 'recolhido', 'reconciliado');

-- CreateTable
CREATE TABLE "sessao_bar" (
    "id" TEXT NOT NULL,
    "evento_campo_id" TEXT,
    "fundo_maneio" DECIMAL(12,2) NOT NULL,
    "numerario_caixa" DECIMAL(12,2),
    "mbway_declarado_total" DECIMAL(12,2),
    "lucro" DECIMAL(12,2),
    "encerrada" BOOLEAN NOT NULL DEFAULT false,
    "aberta_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechada_em" TIMESTAMP(3),
    "responsavel_id" TEXT,
    "registado_por_id" TEXT,

    CONSTRAINT "sessao_bar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessao_bar_operador" (
    "id" TEXT NOT NULL,
    "sessao_bar_id" TEXT NOT NULL,
    "operador_bar_id" TEXT NOT NULL,
    "entrada_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "saida_em" TIMESTAMP(3),

    CONSTRAINT "sessao_bar_operador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categoria_despesa_bar" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "categoria_despesa_bar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "despesa_bar" (
    "id" TEXT NOT NULL,
    "sessao_bar_id" TEXT NOT NULL,
    "categoria_id" TEXT NOT NULL,
    "descricao" TEXT,
    "valor" DECIMAL(12,2) NOT NULL,
    "comprovativo_url" TEXT,

    CONSTRAINT "despesa_bar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "declaracao_mbway_bar" (
    "id" TEXT NOT NULL,
    "sessao_bar_id" TEXT NOT NULL,
    "operador_bar_id" TEXT NOT NULL,
    "telemovel" TEXT NOT NULL,
    "valor_total" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "declaracao_mbway_bar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "compromisso_mbway_bar" (
    "id" TEXT NOT NULL,
    "declaracao_id" TEXT NOT NULL,
    "valor" DECIMAL(12,2) NOT NULL,
    "estado" "estado_compromisso_mbway_bar" NOT NULL DEFAULT 'pendente_transferencia',
    "comprovativo_transferencia_url" TEXT,

    CONSTRAINT "compromisso_mbway_bar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "numerario_bar" (
    "id" TEXT NOT NULL,
    "sessao_bar_id" TEXT NOT NULL,
    "valor" DECIMAL(12,2) NOT NULL,
    "estado" "estado_numerario_bar" NOT NULL DEFAULT 'espera_recolha',

    CONSTRAINT "numerario_bar_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categoria_despesa_bar_slug_key" ON "categoria_despesa_bar"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "numerario_bar_sessao_bar_id_key" ON "numerario_bar"("sessao_bar_id");

-- AddForeignKey
ALTER TABLE "sessao_bar" ADD CONSTRAINT "sessao_bar_evento_campo_id_fkey" FOREIGN KEY ("evento_campo_id") REFERENCES "evento_campo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessao_bar_operador" ADD CONSTRAINT "sessao_bar_operador_sessao_bar_id_fkey" FOREIGN KEY ("sessao_bar_id") REFERENCES "sessao_bar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessao_bar_operador" ADD CONSTRAINT "sessao_bar_operador_operador_bar_id_fkey" FOREIGN KEY ("operador_bar_id") REFERENCES "operador_bar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "despesa_bar" ADD CONSTRAINT "despesa_bar_sessao_bar_id_fkey" FOREIGN KEY ("sessao_bar_id") REFERENCES "sessao_bar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "despesa_bar" ADD CONSTRAINT "despesa_bar_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categoria_despesa_bar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "declaracao_mbway_bar" ADD CONSTRAINT "declaracao_mbway_bar_sessao_bar_id_fkey" FOREIGN KEY ("sessao_bar_id") REFERENCES "sessao_bar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "declaracao_mbway_bar" ADD CONSTRAINT "declaracao_mbway_bar_operador_bar_id_fkey" FOREIGN KEY ("operador_bar_id") REFERENCES "operador_bar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "compromisso_mbway_bar" ADD CONSTRAINT "compromisso_mbway_bar_declaracao_id_fkey" FOREIGN KEY ("declaracao_id") REFERENCES "declaracao_mbway_bar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "numerario_bar" ADD CONSTRAINT "numerario_bar_sessao_bar_id_fkey" FOREIGN KEY ("sessao_bar_id") REFERENCES "sessao_bar"("id") ON DELETE CASCADE ON UPDATE CASCADE;
