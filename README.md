> **Legacy version.** This branch keeps the original Remix app that ran latamap.com until February 2026. The current site is on [`main`](https://github.com/CalebLovell/latamap).

# Latin American Political History Map

This project is a visual timeline of the political history of Latin America.

## Running project

-  Develop locally with `npm run dev`

## Database

-  Make sure the database string in `.env.example` is updated
   -  Ex: Railway > Project > Variable > DATABASE_URL

## Prisma

Update Data

-  View it locally with `npm run db:studio`
-  Fully delete and repopulate data with `npm run db:reset`

Prisma Commands

-  migrate: npx prisma migrate dev --name ${NAME}
