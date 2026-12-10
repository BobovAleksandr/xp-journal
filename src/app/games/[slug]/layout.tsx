import type { ReactNode } from "react";

// @modal — слот для лайтбокса скриншотов: поверх страницы игры он открывается по маршруту screenshots/[index]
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
      {modal}
    </>
  );
}
