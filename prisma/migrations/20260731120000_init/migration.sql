-- CreateTable
CREATE TABLE "expenses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "amount_usd" REAL NOT NULL,
    "amount_rub" REAL NOT NULL,
    "amount_vnd" REAL NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "budget" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "amount_usd" REAL NOT NULL,
    "amount_rub" REAL NOT NULL,
    "amount_vnd" REAL NOT NULL,
    "updated_at" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "expenses_created_at_idx" ON "expenses"("created_at");
