# instant-nav rig: xp-journal

- BUILD: `npm run test:e2e:build` (= `cross-env EXPOSE_TESTING_API=1 next build --turbopack`). Отдельная сборка с тестовым API; боевой `npm run build` его не включает.
- EXPOSE: `experimental.exposeTestingApiInProductionBuild` в `next.config.ts`, включается только при `EXPOSE_TESTING_API=1`.
- RUN: `npm run test:e2e` (Playwright сам поднимает `next start -p 3100` через `webServer`, baseURL `http://localhost:3100`). Dev-сервер на :3000 не трогает.
- TEST USER: public; no authentication. Данные идут из реального IGDB (нужны IGDB_* в `.env`), ответы кэшируются на час.
- DRIFT: none known для публичных страниц. `/games` требует входа через Google и тестами не покрыта (нет тестового аккаунта).
- CONTRACTS: под блокировкой instant() виден shell (скелетон из loading.tsx), настоящего h1 ещё нет, после снятия блокировки h1 появляется.
  - переходы: серия -> игра, поиск -> игра, игра -> серия, игра -> компания
  - первая загрузка: игра, серия, компания, поиск
  - маркеры: `game-page-skeleton`, `series-page-skeleton`, `page-loader` (компания, поиск)
- LOOP: build (test:e2e:build) -> test:e2e -> правка -> повтор; агенту нужен доступ в сеть к IGDB.
- LIVENESS: n/a; local build and start
- WALLS: `/` отдаёт 404 (пустая `(home)`), поэтому `webServer.url` указывает на `/login`. Сборка `.next` общая с `next build`, dev использует `.next/dev`.
