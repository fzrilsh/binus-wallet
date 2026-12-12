-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "username" VARCHAR(50) NOT NULL,
    "full_name" VARCHAR(100) NOT NULL,
    "password_hash" VARCHAR(100) NOT NULL,
    "role" VARCHAR(10) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_users" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "balance" BIGINT NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_wallets" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "type" VARCHAR(10) NOT NULL,
    "sender_wallet_id" UUID,
    "receiver_wallet_id" UUID NOT NULL,
    "amount" BIGINT NOT NULL,
    "sender_balance_after" BIGINT,
    "receiver_balance_after" BIGINT,
    "note" VARCHAR(140),
    "initiated_by_user_id" UUID NOT NULL,
    "idempotency_key" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_transactions" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "uq_wallets_user_id" ON "wallets"("user_id");

-- CreateIndex
CREATE INDEX "ix_transactions_sender_created" ON "transactions"("sender_wallet_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "ix_transactions_receiver_created" ON "transactions"("receiver_wallet_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "ix_transactions_created_desc" ON "transactions"("created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "uq_transactions_idempotency" ON "transactions"("initiated_by_user_id", "idempotency_key");

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "fk_wallets_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "fk_transactions_sender_wallet_id" FOREIGN KEY ("sender_wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "fk_transactions_receiver_wallet_id" FOREIGN KEY ("receiver_wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "fk_transactions_initiated_by_user_id" FOREIGN KEY ("initiated_by_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Case-insensitive unique username
CREATE UNIQUE INDEX "uq_users_username_lower" ON "users" (LOWER("username"));

-- Role constraint on users
ALTER TABLE "users"
  ADD CONSTRAINT "ck_users_role" CHECK ("role" IN ('ADMIN', 'USER'));

-- Non-negative balance safeguard on wallets
ALTER TABLE "wallets"
  ADD CONSTRAINT "ck_wallets_balance" CHECK ("balance" >= 0);

-- Transaction domain constraints
ALTER TABLE "transactions"
  ADD CONSTRAINT "ck_transactions_type" CHECK ("type" IN ('TOPUP', 'TRANSFER')),
  ADD CONSTRAINT "ck_transactions_amount" CHECK ("amount" > 0),
  ADD CONSTRAINT "ck_transactions_type_wallets" CHECK (
    ("type" = 'TOPUP' AND "sender_wallet_id" IS NULL)
    OR (
      "type" = 'TRANSFER'
      AND "sender_wallet_id" IS NOT NULL
      AND "sender_wallet_id" <> "receiver_wallet_id"
    )
  );
