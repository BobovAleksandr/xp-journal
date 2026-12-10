import PageSection from "@/shared/components/PageSection/PageSection";
import styles from "./Screenshots.module.scss";
import { TClientScreenshot } from "@/entities/game/model/types";
import Screenshot from "@/features/ScreenshotGallery/Screenshot/Screenshot";
import { PUBLIC_ROUTES } from "@/app/constants";

type ScreenshotsProps = {
  slug: string;
  screenshots: TClientScreenshot[];
  gameName: string;
};

// Каждый скриншот — ссылка на screenshots/[index]: лайтбокс открывается поверх страницы (перехваченный маршрут)
const Screenshots = ({ slug, screenshots, gameName }: ScreenshotsProps) => {
  return (
    <PageSection heading="Скриншоты">
      <ul className={styles.screenshots}>
        {screenshots.map((screen, index) => (
          <li key={screen.id}>
            <Screenshot
              imageId={screen.imageId}
              alt={`Скриншот ${gameName}`}
              href={`${PUBLIC_ROUTES.GAMES}${slug}/screenshots/${index}/`}
            />
          </li>
        ))}
      </ul>
    </PageSection>
  );
};

export default Screenshots;
