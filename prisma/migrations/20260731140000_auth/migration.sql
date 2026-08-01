-- Reset for auth multi-user schema
PRAGMA foreign_keys=OFF;
DROP TABLE IF EXISTS "expenses";
DROP TABLE IF EXISTS "budget";
DROP TABLE IF EXISTS "sessions";
DROP TABLE IF EXISTS "users";
PRAGMA foreign_keys=ON;

CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "login" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "initials" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "users_login_key" ON "users"("login");

CREATE TABLE "sessions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "token" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "sessions_token_key" ON "sessions"("token");
CREATE INDEX "sessions_user_id_idx" ON "sessions"("user_id");

CREATE TABLE "expenses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "amount_usd" REAL NOT NULL,
    "amount_rub" REAL NOT NULL,
    "amount_vnd" REAL NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "expenses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "expenses_user_id_created_at_idx" ON "expenses"("user_id", "created_at");

CREATE TABLE "budget" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "amount_usd" REAL NOT NULL,
    "amount_rub" REAL NOT NULL,
    "amount_vnd" REAL NOT NULL,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "budget_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "budget_user_id_key" ON "budget"("user_id");
