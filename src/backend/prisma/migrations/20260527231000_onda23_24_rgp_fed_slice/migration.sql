-- Onda 23 RGP + Onda 24 FED (ADRs 13.006, 13.007)

ALTER TABLE "pessoa" ADD COLUMN IF NOT EXISTS "numero_identificacao" TEXT;
ALTER TABLE "temporada" ADD COLUMN IF NOT EXISTS "rotulo_federativo" TEXT;

CREATE TYPE "tipo_solicitacao_rgpd" AS ENUM ('acesso', 'portabilidade', 'conformidade');
CREATE TYPE "estado_exportacao_rgpd" AS ENUM ('pendente', 'em_processamento', 'concluida', 'erro');
CREATE TYPE "unidade_retencao" AS ENUM ('temporadas', 'temporadas_apos_cessacao', 'anos_civis');
CREATE TYPE "accao_fim_retencao" AS ENUM ('anonimizar', 'eliminar', 'arquivar');
CREATE TYPE "estado_inscricao_fpf" AS ENUM ('rascunho', 'submetida_externa', 'regularizada', 'irregular', 'documentacao_em_falta');
CREATE TYPE "gate_federativo_modo" AS ENUM ('consultivo', 'bloqueio_condicional');
CREATE TYPE "estado_exportacao_af_porto" AS ENUM ('validando', 'pronto', 'erro');

CREATE TABLE "politica_retencao" (
    "id" TEXT NOT NULL,
    "categoria_slug" TEXT NOT NULL,
    "rotulo" TEXT NOT NULL,
    "unidade" "unidade_retencao" NOT NULL,
    "valor" INTEGER NOT NULL,
    "accao_fim" "accao_fim_retencao" NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "actualizado_em" TIMESTAMP(3) NOT NULL,
    "actualizado_por_id" TEXT,
    CONSTRAINT "politica_retencao_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "politica_retencao_categoria_slug_key" ON "politica_retencao"("categoria_slug");

CREATE TABLE "execucao_retencao" (
    "id" TEXT NOT NULL,
    "iniciada_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "categorias_json" JSONB NOT NULL DEFAULT '[]',
    "totais_json" JSONB NOT NULL DEFAULT '{}',
    CONSTRAINT "execucao_retencao_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "solicitacao_rgpd" (
    "id" TEXT NOT NULL,
    "tipo" "tipo_solicitacao_rgpd" NOT NULL,
    "pessoa_id" TEXT NOT NULL,
    "solicitado_por_id" TEXT,
    "descricao" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "solicitacao_rgpd_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "exportacao_rgpd" (
    "id" TEXT NOT NULL,
    "solicitacao_id" TEXT NOT NULL,
    "pessoa_id" TEXT NOT NULL,
    "estado" "estado_exportacao_rgpd" NOT NULL DEFAULT 'pendente',
    "ficheiro_zip_path" TEXT,
    "erro_mensagem" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "concluida_em" TIMESTAMP(3),
    CONSTRAINT "exportacao_rgpd_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "consentimento_rgpd" (
    "id" TEXT NOT NULL,
    "pessoa_id" TEXT NOT NULL,
    "finalidade" TEXT NOT NULL,
    "aceite" BOOLEAN NOT NULL DEFAULT true,
    "aceite_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revogado_em" TIMESTAMP(3),
    CONSTRAINT "consentimento_rgpd_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "consentimento_rgpd_pessoa_id_finalidade_idx" ON "consentimento_rgpd"("pessoa_id", "finalidade");

CREATE TABLE "conta_supervisionada" (
    "id" TEXT NOT NULL,
    "menor_pessoa_id" TEXT NOT NULL,
    "supervisor_utilizador_id" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "conta_supervisionada_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "conta_supervisionada_menor_pessoa_id_supervisor_utilizador_id_key" ON "conta_supervisionada"("menor_pessoa_id", "supervisor_utilizador_id");

CREATE TABLE "gate_federativo_config" (
    "id" TEXT NOT NULL,
    "gate_modo" "gate_federativo_modo" NOT NULL DEFAULT 'consultivo',
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "gate_federativo_config_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "inscricao_fpf" (
    "id" TEXT NOT NULL,
    "pessoa_id" TEXT NOT NULL,
    "temporada_id" TEXT NOT NULL,
    "escalao_id" TEXT NOT NULL,
    "estado" "estado_inscricao_fpf" NOT NULL DEFAULT 'rascunho',
    "numero_federado" TEXT,
    "data_submissao_externa" DATE,
    "observacoes" TEXT,
    "actualizado_em" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "inscricao_fpf_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "inscricao_fpf_temporada_id_escalao_id_idx" ON "inscricao_fpf"("temporada_id", "escalao_id");

CREATE TABLE "mapeamento_coluna_af_porto" (
    "id" TEXT NOT NULL,
    "coluna_interna" TEXT NOT NULL,
    "coluna_portal" TEXT NOT NULL,
    "obrigatorio" BOOLEAN NOT NULL DEFAULT false,
    "formato" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "mapeamento_coluna_af_porto_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "mapeamento_coluna_af_porto_coluna_portal_key" ON "mapeamento_coluna_af_porto"("coluna_portal");

CREATE TABLE "exportacao_af_porto" (
    "id" TEXT NOT NULL,
    "temporada_id" TEXT NOT NULL,
    "escalao_id" TEXT NOT NULL,
    "estado" "estado_exportacao_af_porto" NOT NULL DEFAULT 'validando',
    "ficheiro_csv_path" TEXT,
    "erros_validacao" JSONB NOT NULL DEFAULT '[]',
    "criado_por_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "exportacao_af_porto_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ficha_jogo_pdf" (
    "id" TEXT NOT NULL,
    "evento_campo_id" TEXT NOT NULL,
    "ficheiro_pdf_path" TEXT NOT NULL,
    "gerado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gerado_por_id" TEXT NOT NULL,
    CONSTRAINT "ficha_jogo_pdf_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ficha_jogo_pdf_evento_campo_id_key" ON "ficha_jogo_pdf"("evento_campo_id");

ALTER TABLE "solicitacao_rgpd" ADD CONSTRAINT "solicitacao_rgpd_pessoa_id_fkey" FOREIGN KEY ("pessoa_id") REFERENCES "pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "exportacao_rgpd" ADD CONSTRAINT "exportacao_rgpd_solicitacao_id_fkey" FOREIGN KEY ("solicitacao_id") REFERENCES "solicitacao_rgpd"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "exportacao_rgpd" ADD CONSTRAINT "exportacao_rgpd_pessoa_id_fkey" FOREIGN KEY ("pessoa_id") REFERENCES "pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "consentimento_rgpd" ADD CONSTRAINT "consentimento_rgpd_pessoa_id_fkey" FOREIGN KEY ("pessoa_id") REFERENCES "pessoa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "conta_supervisionada" ADD CONSTRAINT "conta_supervisionada_menor_pessoa_id_fkey" FOREIGN KEY ("menor_pessoa_id") REFERENCES "pessoa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "conta_supervisionada" ADD CONSTRAINT "conta_supervisionada_supervisor_utilizador_id_fkey" FOREIGN KEY ("supervisor_utilizador_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "inscricao_fpf" ADD CONSTRAINT "inscricao_fpf_pessoa_id_fkey" FOREIGN KEY ("pessoa_id") REFERENCES "pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "inscricao_fpf" ADD CONSTRAINT "inscricao_fpf_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "inscricao_fpf" ADD CONSTRAINT "inscricao_fpf_escalao_id_fkey" FOREIGN KEY ("escalao_id") REFERENCES "escalao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "exportacao_af_porto" ADD CONSTRAINT "exportacao_af_porto_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "exportacao_af_porto" ADD CONSTRAINT "exportacao_af_porto_escalao_id_fkey" FOREIGN KEY ("escalao_id") REFERENCES "escalao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "exportacao_af_porto" ADD CONSTRAINT "exportacao_af_porto_criado_por_id_fkey" FOREIGN KEY ("criado_por_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ficha_jogo_pdf" ADD CONSTRAINT "ficha_jogo_pdf_evento_campo_id_fkey" FOREIGN KEY ("evento_campo_id") REFERENCES "evento_campo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ficha_jogo_pdf" ADD CONSTRAINT "ficha_jogo_pdf_gerado_por_id_fkey" FOREIGN KEY ("gerado_por_id") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
