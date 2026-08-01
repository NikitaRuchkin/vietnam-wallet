-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_news_archive" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "news_id" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'archived',
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "url" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT '',
    "published_at" DATETIME,
    "archived_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "news_archive_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_news_archive" ("archived_at", "id", "news_id", "published_at", "source", "summary", "title", "url", "user_id", "kind") SELECT "archived_at", "id", "news_id", "published_at", "source", "summary", "title", "url", "user_id", 'archived' FROM "news_archive";
DROP TABLE "news_archive";
ALTER TABLE "new_news_archive" RENAME TO "news_archive";
CREATE INDEX "news_archive_user_id_archived_at_idx" ON "news_archive"("user_id", "archived_at");
CREATE INDEX "news_archive_user_id_kind_idx" ON "news_archive"("user_id", "kind");
CREATE UNIQUE INDEX "news_archive_user_id_news_id_key" ON "news_archive"("user_id", "news_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
