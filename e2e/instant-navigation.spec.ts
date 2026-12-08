import { test, expect } from "@playwright/test";
import { instant } from "@next/playwright";

// Страницы публичные, авторизация не нужна. Данные идут из реального IGDB (кэшируются на час).
// Страница /games требует входа через Google, поэтому здесь не покрыта.
//
// Под блокировкой instant() должен быть виден статический shell маршрута (скелетон из loading.tsx),
// а настоящее содержимое (h1) - ещё отсутствовать. После снятия блокировки содержимое появляется.

const GAME = "/games/the-legend-of-zelda/";
const SERIES = "/series/the-legend-of-zelda/";
const COMPANY = "/companies/nintendo/";
const SEARCH = "/search/?q=zelda";

const heading = (page: import("@playwright/test").Page) =>
  page.getByRole("heading", { level: 1 });

test.describe("клиентские переходы", () => {
  test("серия -> игра: shell игры виден сразу", async ({ page }) => {
    await page.goto(SERIES);
    const link = page.locator('a[href^="/games/"]').first();
    await expect(link).toBeVisible();

    await instant(page, async () => {
      await link.click();
      await expect(page.getByTestId("game-page-skeleton")).toBeVisible();
      await expect(heading(page)).toHaveCount(0);
    });
    await expect(heading(page)).toBeVisible();
  });

  test("поиск -> игра: shell игры виден сразу", async ({ page }) => {
    await page.goto(SEARCH);
    const link = page.locator('a[href^="/games/"]').first();
    await expect(link).toBeVisible();

    await instant(page, async () => {
      await link.click();
      await expect(page.getByTestId("game-page-skeleton")).toBeVisible();
      await expect(heading(page)).toHaveCount(0);
    });
    await expect(heading(page)).toBeVisible();
  });

  test("игра -> серия: shell серии виден сразу", async ({ page }) => {
    await page.goto(GAME);
    const link = page.locator('a[href^="/series/"]').first();
    await expect(link).toBeVisible();

    await instant(page, async () => {
      await link.click();
      await expect(page.getByTestId("series-page-skeleton")).toBeVisible();
      await expect(heading(page)).toHaveCount(0);
    });
    await expect(heading(page)).toBeVisible();
  });

  test("игра -> компания: shell компании виден сразу", async ({ page }) => {
    await page.goto(GAME);
    const link = page.locator('a[href^="/companies/"]').first();
    await expect(link).toBeVisible();

    await instant(page, async () => {
      await link.click();
      await expect(page.getByTestId("page-loader")).toBeVisible();
      await expect(heading(page)).toHaveCount(0);
    });
    await expect(heading(page)).toBeVisible();
  });
});

test.describe("первая загрузка", () => {
  const cases: { name: string; url: string; shell: string }[] = [
    { name: "игра", url: GAME, shell: "game-page-skeleton" },
    { name: "серия", url: SERIES, shell: "series-page-skeleton" },
    { name: "компания", url: COMPANY, shell: "page-loader" },
    { name: "поиск", url: SEARCH, shell: "page-loader" },
  ];

  for (const { name, url, shell } of cases) {
    test(`${name}: shell отдаётся в первом ответе`, async ({ page, baseURL }) => {
      await instant(
        page,
        async () => {
          await page.goto(url);
          await expect(page.getByTestId(shell)).toBeVisible();
          await expect(heading(page)).toHaveCount(0);
        },
        { baseURL: baseURL! }
      );
      await expect(heading(page)).toBeVisible();
    });
  }
});
