-- CreateTable
CREATE TABLE "news_archive" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "news_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "url" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT '',
    "published_at" DATETIME,
    "archived_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "news_archive_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "news_archive_user_id_archived_at_idx" ON "news_archive"("user_id", "archived_at");

-- CreateIndex
CREATE UNIQUE INDEX "news_archive_user_id_news_id_key" ON "news_archive"("user_id", "news_id");
