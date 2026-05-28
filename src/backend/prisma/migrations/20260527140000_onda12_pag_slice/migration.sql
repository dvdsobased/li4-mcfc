-- CreateEnum
CREATE TYPE "canal_pagamento" AS ENUM ('mbway', 'numerario', 'iban');

-- CreateEnum
CREATE TYPE "estado_pagamento" AS ENUM ('aguarda_validacao', 'validado', 'rejeitado', 'entregue', 'recebido_tesoureiro');

-- CreateTable
CREATE TABLE "contexto_pagamento" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "valor_referencia" DECIMAL(12,2),
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "contexto_pagamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contexto_pagamento_pd" (
    "id" TEXT NOT NULL,
    "contexto_pagamento_id" TEXT NOT NULL,
    "utilizador_id" TEXT NOT NULL,
    "telemovel_mbway" TEXT,
    "principal" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contexto_pagamento_pd_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagamento" (
    "id" TEXT NOT NULL,
    "temporada_id" TEXT NOT NULL,
    "contexto_pagamento_id" TEXT NOT NULL,
    "pagador_pessoa_id" TEXT NOT NULL,
    "pd_utilizador_id" TEXT,
    "canal" "canal_pagamento" NOT NULL,
    "estado" "estado_pagamento" NOT NULL DEFAULT 'aguarda_validacao',
    "valor" DECIMAL(12,2) NOT NULL,
    "comprovativo_url" TEXT,
    "periodo_referencia" TEXT,
    "motivo_rejeicao" TEXT,
    "responsavel_id" TEXT,
    "registado_por_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pagamento_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "contexto_pagamento_slug_key" ON "contexto_pagamento"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "contexto_pagamento_pd_contexto_pagamento_id_utilizador_id_key" ON "contexto_pagamento_pd"("contexto_pagamento_id", "utilizador_id");

-- CreateIndex
CREATE INDEX "pagamento_contexto_pagamento_id_estado_idx" ON "pagamento"("contexto_pagamento_id", "estado");

-- CreateIndex
CREATE INDEX "pagamento_pd_utilizador_id_estado_idx" ON "pagamento"("pd_utilizador_id", "estado");

-- AddForeignKey
ALTER TABLE "contexto_pagamento_pd" ADD CONSTRAINT "contexto_pagamento_pd_contexto_pagamento_id_fkey" FOREIGN KEY ("contexto_pagamento_id") REFERENCES "contexto_pagamento"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contexto_pagamento_pd" ADD CONSTRAINT "contexto_pagamento_pd_utilizador_id_fkey" FOREIGN KEY ("utilizador_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento" ADD CONSTRAINT "pagamento_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento" ADD CONSTRAINT "pagamento_contexto_pagamento_id_fkey" FOREIGN KEY ("contexto_pagamento_id") REFERENCES "contexto_pagamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento" ADD CONSTRAINT "pagamento_pagador_pessoa_id_fkey" FOREIGN KEY ("pagador_pessoa_id") REFERENCES "pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento" ADD CONSTRAINT "pagamento_pd_utilizador_id_fkey" FOREIGN KEY ("pd_utilizador_id") REFERENCES "utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento" ADD CONSTRAINT "pagamento_responsavel_id_fkey" FOREIGN KEY ("responsavel_id") REFERENCES "utilizador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento" ADD CONSTRAINT "pagamento_registado_por_id_fkey" FOREIGN KEY ("registado_por_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
