-- Onda 15 — EntregaPD + junction (UC-PAG-03)

CREATE TYPE "estado_entrega_pd" AS ENUM ('aberta', 'entregue', 'recebida_tesoureiro');

CREATE TABLE "entrega_pd" (
    "id" TEXT NOT NULL,
    "pd_utilizador_id" TEXT NOT NULL,
    "identificador" TEXT NOT NULL,
    "estado" "estado_entrega_pd" NOT NULL DEFAULT 'aberta',
    "total" DECIMAL(12,2) NOT NULL,
    "data_fecho" TIMESTAMP(3),
    "data_confirmacao_tesoureiro" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "entrega_pd_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "entrega_pd_identificador_key" ON "entrega_pd"("identificador");

CREATE TABLE "entrega_pd_pagamento" (
    "entrega_pd_id" TEXT NOT NULL,
    "pagamento_id" TEXT NOT NULL,

    CONSTRAINT "entrega_pd_pagamento_pkey" PRIMARY KEY ("entrega_pd_id","pagamento_id")
);

ALTER TABLE "entrega_pd" ADD CONSTRAINT "entrega_pd_pd_utilizador_id_fkey" FOREIGN KEY ("pd_utilizador_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "entrega_pd_pagamento" ADD CONSTRAINT "entrega_pd_pagamento_entrega_pd_id_fkey" FOREIGN KEY ("entrega_pd_id") REFERENCES "entrega_pd"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "entrega_pd_pagamento" ADD CONSTRAINT "entrega_pd_pagamento_pagamento_id_fkey" FOREIGN KEY ("pagamento_id") REFERENCES "pagamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
