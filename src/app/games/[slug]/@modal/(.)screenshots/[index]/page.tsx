import { Suspense } from "react";
import Loading from "./loading";
import { notFound } from "next/navigation";
import getGameBySlug from "@/shared/api/toIgdb/getGameBySlug";
import ScreenshotModal from "@/features/ScreenshotGallery/ScreenshotViewer/ScreenshotModal";

type Props = {
  params: Promise<{ slug: string; index: string }>;
};

// Перехваченный маршрут: при переходе по ссылке со страницы игры скриншот открывается окном поверх неё,
// а при обновлении страницы или прямой ссылке работает обычный screenshots/[index]
async function ScreenshotContent({ params }: Props) {
  const { slug, index } = await params;
  const game = await getGameBySlug(slug);
  const screenshots = game?.screenshots ?? [];
  const current = Number(index);
  if (!game || !Number.isInteger(current) || current < 0 || current >= screenshots.length) notFound();

  return (
    <ScreenshotModal
      slug={slug}
      gameName={game.name}
      screenshots={screenshots.map(({ id, imageId }) => ({ id, imageId }))}
      initialIndex={current}
    />
  );
}

// params читаются внутри Suspense: оболочка маршрута не ждёт данных
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <ScreenshotContent params={params} />
    </Suspense>
  );
}
