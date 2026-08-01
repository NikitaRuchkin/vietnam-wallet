# Vietnam Wallet

Next.js-приложение для поездки во Вьетнам: конвертер RUB / USD / VND, бюджет, траты и новости.

## Стек

- Next.js App Router
- SQLite + Prisma (файл БД, Docker не обязателен)
- Liquid Glass UI
- Курсы ЦБ РФ (публичный API), кэш fetch раз в час

## Секреты и переменные окружения

В репозитории **нет** API-ключей и паролей. Внешние источники (ЦБ РФ, RSS, перевод) — публичные, без токенов.

Чувствительное хранится только локально / на сервере и **не коммитится**:

| Что                | Где                                             |
| ------------------ | ----------------------------------------------- |
| `.env`             | gitignored — см. `.env.example`                 |
| SQLite БД (`*.db`) | gitignored — логины/хеши паролей, сессии, траты |
| `/data/*.json`     | gitignored — локальные данные                   |

### Локально

```bash
cp .env.example .env
# при необходимости поправь PORT / DATABASE_URL
```

Минимальный набор:

```env
PORT=3000
DATABASE_URL="file:./dev.db"
```

### Production (VPS)

Файл на сервере (не в git), например `/opt/vietnam-wallet/app/.env` и/или переменные в systemd:

```env
NODE_ENV=production
PORT=3000
HOSTNAME=127.0.0.1
DATABASE_URL="file:/opt/vietnam-wallet/data/vietnam-wallet.db"
NEXT_TELEMETRY_DISABLED=1
```

БД и `.env` остаются только на сервере. Пароли пользователей — bcrypt-хеши в SQLite, не в коде.

Если позже появятся внешние API-ключи — добавляй только в `.env` / systemd `Environment=` и в `.env.example` как пустой комментарий-плейсхолдер.

## Локальный запуск

```bash
npm install
cp .env.example .env
npx prisma migrate deploy
npm run dev
```

Или на порту 3077:

```bash
npm run dev -- -p 3077
```

БД создаётся в `prisma/dev.db` (или путь из `DATABASE_URL`).

| Команда              | Описание               |
| -------------------- | ---------------------- |
| `npm run db:migrate` | dev-миграция           |
| `npm run db:deploy`  | применить миграции     |
| `npm run db:studio`  | Prisma Studio          |
| `npm run docker:up`  | полный деплой в Docker |

## Docker

```bash
docker compose up --build -d
```

SQLite-файл хранится в volume `wallet-data` → `/app/data/vietnam-wallet.db`.

## CI/CD (GitHub Actions → VPS)

При каждом push в `main` (и вручную через **Actions → Deploy → Run workflow**) GitHub:

1. Собирает Next.js `standalone` на runner (не на VPS — там мало RAM)
2. Заливает архив по SSH
3. Обновляет `/opt/vietnam-wallet`, гоняет `prisma migrate deploy`, перезапускает `vietnam-wallet`
4. **Не трогает** `x-ui` / Caddy

### Secrets репозитория

Settings → Secrets and variables → Actions:

| Secret           | Значение                                            |
| ---------------- | --------------------------------------------------- |
| `DEPLOY_HOST`    | IP сервера (например `95.81.120.180`)               |
| `DEPLOY_USER`    | `root`                                              |
| `DEPLOY_SSH_KEY` | приватный deploy-ключ (весь PEM, включая BEGIN/END) |

Публичный ключ должен быть в `~/.ssh/authorized_keys` на сервере. Пароль root в Actions **не кладём**.

## Табы

1. **Конвертер** — VND → RUB → USD, debounce 500 мс
2. **Траты** — бюджет (RUB → USD → VND), фильтры
3. **Обзор** — курсы и сводка
4. **Новости** — RSS + важные события
