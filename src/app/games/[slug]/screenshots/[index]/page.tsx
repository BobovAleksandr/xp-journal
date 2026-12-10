import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PageLoader from "@/shared/components/PageLoader/PageLoader";
import { notFound } from "next/navigation";
import getGameBySlug from "@/shared/api/toIgdb/getGameBySlug";
import { PUBLIC_ROUTES } from "@/app/constants";
import ScreenshotViewer from "@/features/ScreenshotGallery/ScreenshotViewer/ScreenshotViewer";
import PageHeading from "@/shared/components/PageHeading/PageHeading";
import styles from "./page.module.scss";

type Props = {
  params: Promise<{ slug: string; index: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, index } = await params;
  const game = await getGameBySlug(slug);
  const total = game?.screenshots?.length ?? 0;
  const current = Number(index);
  if (!game || !Number.isInteger(current) || current < 0 || current >= total) {
    return { title: "Скриншот не найден" };
  }

  return {
    title: `Скриншот ${current + 1} из ${total} — ${game.name}`,
    description: `Скриншот ${current + 1} из ${total} к игре «${game.name}». Листайте кадры и возвращайтесь на страницу игры.`,
  };
}

// Отдельная страница скриншота: прямая ссылка, обновление страницы. Со страницы игры тот же адрес открывается окном
async function ScreenshotContent({ params }: Props) {
  const { slug, index } = await params;
  const game = await getGameBySlug(slug);
  const screenshots = game?.screenshots ?? [];
  const current = Number(index);
  if (!game || !Number.isInteger(current) || current < 0 || current >= screenshots.length) notFound();

  return (
    <>
      <PageHeading>{game.name}</PageHeading>
      <ScreenshotViewer
        slug={slug}
        gameName={game.name}
        screenshots={screenshots.map(({ id, imageId }) => ({ id, imageId }))}
        initialIndex={current}
      />
      <Link href={`${PUBLIC_ROUTES.GAMES}${slug}/`} className={styles.back}>
        К странице игры
      </Link>
    </>
  );
}

// params читаются внутри Suspense: оболочка маршрута не ждёт данных
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<PageLoader />}>
      <ScreenshotContent params={params} />
    </Suspense>
  );
}
