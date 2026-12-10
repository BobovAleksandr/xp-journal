import { Suspense, type ReactNode } from "react";

// @modal — слот для лайтбокса скриншотов: поверх страницы игры он открывается по маршруту screenshots/[index].
// Слот под Suspense: сегмент [...catchAll] динамический, и без границы он блокирует переход на страницу игры
export default function GameLayout({
  children,
  modal,
}: {
  children: ReactNode;
  modal: ReactNode;
}) {
  return (
    <>
      {children}
      <Suspense fallback={null}>{modal}</Suspense>
    </>
  );
}
