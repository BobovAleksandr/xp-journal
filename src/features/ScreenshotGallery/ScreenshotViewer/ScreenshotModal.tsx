"use client";

import { usePathname, useRouter } from "next/navigation";
import Dialog from "@/shared/components/Dialog/Dialog";
import ScreenshotViewer, { type TViewerScreenshot } from "./ScreenshotViewer";

type Props = {
  slug: string;
  gameName: string;
  screenshots: TViewerScreenshot[];
  initialIndex: number;
};

// Лайтбокс поверх страницы игры: закрытие возвращает на предыдущий адрес (история листания не копится)
const ScreenshotModal = (props: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  // При «назад» Next может оставить слот на прежнем содержимом, поэтому открыт ли лайтбокс, решает адрес
  const isOpen = pathname.includes("/screenshots/");
  return (
    <Dialog isOpen={isOpen} onClose={() => router.back()}>
      <ScreenshotViewer {...props} />
    </Dialog>
  );
};

export default ScreenshotModal;
