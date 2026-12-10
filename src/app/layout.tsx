import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./styles/globals.scss";
import "./styles/variables.scss";
import { ReactNode } from "react";
import Header from "@/widgets/Header/Header";
import ReleaseNotice from "@/widgets/ReleaseNotice/ReleaseNotice";
import styles from './layout.module.scss';

const inter = Inter({
  variable: "--inter",
  weight: ["400", "500"],
  subsets: ["cyrillic", "latin"],
});

const SITE_DESCRIPTION =
  "Личный дневник игр: отмечайте статусы прохождения, ставьте оценки и пишите заметки, смотрите релизы и находите игры, похожие на любимые.";

export const metadata: Metadata = {
  title: {
    default: "XP Journal — личный дневник прохождений игр",
    template: "%s — XP Journal",
  },
  description: SITE_DESCRIPTION,
  applicationName: "XP Journal",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Контент доходит до краёв экрана, отступы под «чёлку» и жестовую панель задаёт safe-area
  viewportFit: "cover",
  // Экранная клавиатура уменьшает область страницы, и шторка с полем не оказывается под ней
  interactiveWidget: "resizes-content",
  themeColor: "#0e1215",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ru" className={inter.className}>
      <body>
        <Header />
        <main className={styles.main}>{children}</main>
        <ReleaseNotice />
      </body>
    </html>
  );
}
