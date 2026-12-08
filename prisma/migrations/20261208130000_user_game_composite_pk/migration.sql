-- Игра в IGDB одна для всех, а запись UserGame у каждого пользователя своя:
-- первичный ключ только по id не давал двум пользователям добавить одну игру.

-- DropIndex (заменяется первичным ключом ниже)
DROP INDEX "UserGame_userId_id_key";

-- AlterTable
ALTER TABLE "UserGame" DROP CONSTRAINT "UserGame_pkey",
ADD CONSTRAINT "UserGame_pkey" PRIMARY KEY ("userId", "id");
