-- CreateEnum
CREATE TYPE "estado_temporada" AS ENUM ('preparacao', 'activa', 'encerrada');

-- CreateTable
CREATE TABLE "pessoa" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "contacto" TEXT,
    "data_nascimento" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pessoa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "utilizador" (
    "id" TEXT NOT NULL,
    "pessoa_id" TEXT,
    "email" TEXT NOT NULL,
    "credenciais_hash" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "utilizador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "papel" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "papel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissao" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "descricao" TEXT,

    CONSTRAINT "permissao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "papel_permissao" (
    "papel_id" TEXT NOT NULL,
    "permissao_id" TEXT NOT NULL,

    CONSTRAINT "papel_permissao_pkey" PRIMARY KEY ("papel_id","permissao_id")
);

-- CreateTable
CREATE TABLE "atribuicao_papel" (
    "id" TEXT NOT NULL,
    "utilizador_id" TEXT NOT NULL,
    "papel_id" TEXT NOT NULL,
    "temporada_id" TEXT,
    "scopes" JSONB NOT NULL DEFAULT '{}',
    "data_inicio" DATE NOT NULL,
    "data_fim" DATE,
    "justificacao" TEXT,

    CONSTRAINT "atribuicao_papel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contexto_sessao_utilizador" (
    "id" TEXT NOT NULL,
    "utilizador_id" TEXT NOT NULL,
    "contexto_activo" JSONB NOT NULL DEFAULT '{}',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contexto_sessao_utilizador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "temporada" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "data_inicio" DATE NOT NULL,
    "data_fim" DATE,
    "activa" BOOLEAN NOT NULL DEFAULT false,
    "estado" "estado_temporada" NOT NULL DEFAULT 'preparacao',

    CONSTRAINT "temporada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "desafio_autenticacao" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "consumido_em" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "desafio_autenticacao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilizador_pessoa_id_key" ON "utilizador"("pessoa_id");

-- CreateIndex
CREATE UNIQUE INDEX "utilizador_email_key" ON "utilizador"("email");

-- CreateIndex
CREATE UNIQUE INDEX "papel_slug_key" ON "papel"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "permissao_codigo_key" ON "permissao"("codigo");

-- CreateIndex
CREATE INDEX "atribuicao_papel_utilizador_id_papel_id_idx" ON "atribuicao_papel"("utilizador_id", "papel_id");

-- CreateIndex
CREATE UNIQUE INDEX "contexto_sessao_utilizador_utilizador_id_key" ON "contexto_sessao_utilizador"("utilizador_id");

-- CreateIndex
CREATE INDEX "desafio_autenticacao_email_idx" ON "desafio_autenticacao"("email");

-- AddForeignKey
ALTER TABLE "utilizador" ADD CONSTRAINT "utilizador_pessoa_id_fkey" FOREIGN KEY ("pessoa_id") REFERENCES "pessoa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "papel_permissao" ADD CONSTRAINT "papel_permissao_papel_id_fkey" FOREIGN KEY ("papel_id") REFERENCES "papel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "papel_permissao" ADD CONSTRAINT "papel_permissao_permissao_id_fkey" FOREIGN KEY ("permissao_id") REFERENCES "permissao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "atribuicao_papel" ADD CONSTRAINT "atribuicao_papel_utilizador_id_fkey" FOREIGN KEY ("utilizador_id") REFERENCES "utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "atribuicao_papel" ADD CONSTRAINT "atribuicao_papel_papel_id_fkey" FOREIGN KEY ("papel_id") REFERENCES "papel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "atribuicao_papel" ADD CONSTRAINT "atribuicao_papel_temporada_id_fkey" FOREIGN KEY ("temporada_id") REFERENCES "temporada"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contexto_sessao_utilizador" ADD CONSTRAINT "contexto_sessao_utilizador_utilizador_id_fkey" FOREIGN KEY ("utilizador_id") REFERENCES "utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;
