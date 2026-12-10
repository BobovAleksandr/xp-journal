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
