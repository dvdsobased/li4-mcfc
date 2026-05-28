-- CreateEnum
CREATE TYPE "prioridade_mvp" AS ENUM ('mvp', 'pos_mvp', 'oos');

-- CreateEnum
CREATE TYPE "visibilidade_analise" AS ENUM ('privado', 'staff_tecnico', 'staff_alargado');

-- CreateTable
CREATE TABLE "configuracao_instancia" (
    "id" TEXT NOT NULL,
    "nome_clube" TEXT NOT NULL,
    "logo_url" TEXT,
    "iban" TEXT,
    "morada" TEXT,
    "parametros_rigor" JSONB NOT NULL DEFAULT '{}',
    "parametros_auditoria" JSONB NOT NULL DEFAULT '{}',
    "parametros_backup" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "configuracao_instancia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuracao_bar" (
    "id" TEXT NOT NULL,
    "nome_estabelecimento" TEXT NOT NULL DEFAULT 'Bar MCFC',
    "parametros" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "configuracao_bar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "funcionalidade_opcional" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "impacto_operacional" TEXT NOT NULL,
    "modulo_afectado" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT false,
    "prioridade_mvp" "prioridade_mvp" NOT NULL,
    "default_activa" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "funcionalidade_opcional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipo_peca_tatica" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "icone_svg_id" TEXT,
    "cor_padrao" TEXT,

    CONSTRAINT "tipo_peca_tatica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipo_seta_tatica" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "traco_padrao" TEXT NOT NULL,

    CONSTRAINT "tipo_seta_tatica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipo_situacao_tatica" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "tipo_situacao_tatica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categoria_exercicio" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "categoria_exercicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esquema_tatico" (
    "id" TEXT NOT NULL,
    "autor_pessoa_id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipo_situacao_id" TEXT NOT NULL,
    "adversario_label" TEXT,
    "visibilidade" "visibilidade_analise" NOT NULL DEFAULT 'privado',
    "evento_campo_id" TEXT,
    "payload" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esquema_tatico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercicio" (
    "id" TEXT NOT NULL,
    "autor_pessoa_id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
    "duracao_min" INTEGER,
    "categoria_id" TEXT NOT NULL,
    "foco" TEXT,
    "visibilidade" "visibilidade_analise" NOT NULL DEFAULT 'privado',
    "payload" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exercicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercicio_evento" (
    "exercicio_id" TEXT NOT NULL,
    "evento_campo_id" TEXT NOT NULL,
    "posicao_sessao" INTEGER,
    "notas" TEXT,

    CONSTRAINT "exercicio_evento_pkey" PRIMARY KEY ("exercicio_id","evento_campo_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "funcionalidade_opcional_slug_key" ON "funcionalidade_opcional"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tipo_peca_tatica_slug_key" ON "tipo_peca_tatica"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tipo_seta_tatica_slug_key" ON "tipo_seta_tatica"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tipo_situacao_tatica_slug_key" ON "tipo_situacao_tatica"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "categoria_exercicio_slug_key" ON "categoria_exercicio"("slug");

-- CreateIndex
CREATE INDEX "esquema_tatico_autor_pessoa_id_idx" ON "esquema_tatico"("autor_pessoa_id");

-- CreateIndex
CREATE INDEX "esquema_tatico_evento_campo_id_idx" ON "esquema_tatico"("evento_campo_id");

-- CreateIndex
CREATE INDEX "exercicio_autor_pessoa_id_idx" ON "exercicio"("autor_pessoa_id");

-- AddForeignKey
ALTER TABLE "esquema_tatico" ADD CONSTRAINT "esquema_tatico_autor_pessoa_id_fkey" FOREIGN KEY ("autor_pessoa_id") REFERENCES "pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "esquema_tatico" ADD CONSTRAINT "esquema_tatico_tipo_situacao_id_fkey" FOREIGN KEY ("tipo_situacao_id") REFERENCES "tipo_situacao_tatica"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "esquema_tatico" ADD CONSTRAINT "esquema_tatico_evento_campo_id_fkey" FOREIGN KEY ("evento_campo_id") REFERENCES "evento_campo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercicio" ADD CONSTRAINT "exercicio_autor_pessoa_id_fkey" FOREIGN KEY ("autor_pessoa_id") REFERENCES "pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercicio" ADD CONSTRAINT "exercicio_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categoria_exercicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercicio_evento" ADD CONSTRAINT "exercicio_evento_exercicio_id_fkey" FOREIGN KEY ("exercicio_id") REFERENCES "exercicio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercicio_evento" ADD CONSTRAINT "exercicio_evento_evento_campo_id_fkey" FOREIGN KEY ("evento_campo_id") REFERENCES "evento_campo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
