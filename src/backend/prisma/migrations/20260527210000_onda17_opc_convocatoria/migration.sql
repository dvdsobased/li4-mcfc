-- CreateEnum
CREATE TYPE "estado_convocatoria" AS ENUM ('rascunho', 'publicada');

-- CreateEnum
CREATE TYPE "confirmacao_convocatoria" AS ENUM ('pendente', 'disponivel', 'indisponivel');

-- CreateEnum
CREATE TYPE "estado_boleia" AS ENUM ('aberta', 'preenchida', 'cancelada');

-- CreateTable
CREATE TABLE "convocatoria" (
    "id" TEXT NOT NULL,
    "evento_campo_id" TEXT NOT NULL,
    "estado" "estado_convocatoria" NOT NULL DEFAULT 'rascunho',
    "publicada_em" TIMESTAMP(3),
    "mensagem" TEXT,

    CONSTRAINT "convocatoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "item_convocatoria" (
    "convocatoria_id" TEXT NOT NULL,
    "atleta_id" TEXT NOT NULL,
    "convocado" BOOLEAN NOT NULL DEFAULT true,
    "confirmacao" "confirmacao_convocatoria" NOT NULL DEFAULT 'pendente',
    "nota" TEXT,
    "confirmado_por_id" TEXT,
    "confirmado_em" TIMESTAMP(3),

    CONSTRAINT "item_convocatoria_pkey" PRIMARY KEY ("convocatoria_id","atleta_id")
);

-- CreateTable
CREATE TABLE "confirmacao_ee" (
    "id" TEXT NOT NULL,
    "convocatoria_id" TEXT NOT NULL,
    "atleta_id" TEXT NOT NULL,
    "utilizador_id" TEXT NOT NULL,
    "confirmacao" "confirmacao_convocatoria" NOT NULL,
    "nota" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "confirmacao_ee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "boleia" (
    "id" TEXT NOT NULL,
    "evento_campo_id" TEXT NOT NULL,
    "ofertante_utilizador_id" TEXT NOT NULL,
    "atleta_beneficiario_id" TEXT,
    "lugares" INTEGER NOT NULL DEFAULT 1,
    "local_encontro" TEXT,
    "nota" TEXT,
    "estado" "estado_boleia" NOT NULL DEFAULT 'aberta',
    "disclaimer_aceite_em" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "boleia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "convocatoria_evento_campo_id_key" ON "convocatoria"("evento_campo_id");

-- CreateIndex
CREATE UNIQUE INDEX "confirmacao_ee_convocatoria_id_atleta_id_utilizador_id_key" ON "confirmacao_ee"("convocatoria_id", "atleta_id", "utilizador_id");

-- CreateIndex
CREATE INDEX "boleia_evento_campo_id_idx" ON "boleia"("evento_campo_id");

-- AddForeignKey
ALTER TABLE "convocatoria" ADD CONSTRAINT "convocatoria_evento_campo_id_fkey" FOREIGN KEY ("evento_campo_id") REFERENCES "evento_campo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_convocatoria" ADD CONSTRAINT "item_convocatoria_convocatoria_id_fkey" FOREIGN KEY ("convocatoria_id") REFERENCES "convocatoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_convocatoria" ADD CONSTRAINT "item_convocatoria_atleta_id_fkey" FOREIGN KEY ("atleta_id") REFERENCES "atleta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_convocatoria" ADD CONSTRAINT "item_convocatoria_confirmado_por_id_fkey" FOREIGN KEY ("confirmado_por_id") REFERENCES "utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "confirmacao_ee" ADD CONSTRAINT "confirmacao_ee_convocatoria_id_fkey" FOREIGN KEY ("convocatoria_id") REFERENCES "convocatoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "confirmacao_ee" ADD CONSTRAINT "confirmacao_ee_convocatoria_id_atleta_id_fkey" FOREIGN KEY ("convocatoria_id", "atleta_id") REFERENCES "item_convocatoria"("convocatoria_id", "atleta_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "confirmacao_ee" ADD CONSTRAINT "confirmacao_ee_utilizador_id_fkey" FOREIGN KEY ("utilizador_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "boleia" ADD CONSTRAINT "boleia_evento_campo_id_fkey" FOREIGN KEY ("evento_campo_id") REFERENCES "evento_campo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "boleia" ADD CONSTRAINT "boleia_ofertante_utilizador_id_fkey" FOREIGN KEY ("ofertante_utilizador_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "boleia" ADD CONSTRAINT "boleia_atleta_beneficiario_id_fkey" FOREIGN KEY ("atleta_beneficiario_id") REFERENCES "atleta"("id") ON DELETE SET NULL ON UPDATE CASCADE;
