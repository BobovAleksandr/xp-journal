import type { Metadata } from "next";
import { truncate } from "@/shared/utils/pageMetadata";
import styles from "./page.module.scss";
import PageSection from "@/shared/components/PageSection/PageSection";
import { notFound } from "next/navigation";
import getCompanyBySlug from "@/shared/api/toIgdb/getCompanyBySlug";
import getGamesByCompany from "@/shared/api/toIgdb/getGamesByCompany";
import convertDate from "@/shared/utils/convertDate";
import countries from "i18n-iso-countries";
import ru from "i18n-iso-countries/langs/ru.json";
import Image from "next/image";
import { IMAGE_QUALITY } from "@/shared/utils/imageQuality";
import { buildImageUrl } from "@/shared/utils/buildImageUrl";
import { COMPANY_STATUSES, TCompanySeries } from "@/entities/company/types";
import Fact from "@/entities/game/ui/Fact/Fact";
import { PUBLIC_ROUTES } from "@/app/constants";
import { sortByReleaseDateDesc } from "@/shared/utils/sortByReleaseDate";
import PageHeading from "@/shared/components/PageHeading/PageHeading";
import {
  convertUrlToFilter,
  getIgdbFilters,
  matchesIgdbFilters,
  matchesName,
} from "@/features/GamesFilter/actions/convertParams";
import CompanyGames from "@/widgets/CompanyGames/CompanyGames";

countries.registerLocale(ru);

type CompanyPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ params }: Pick<CompanyPageProps, "params">): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  if (!company) return { title: "Компания не найдена" };

  return {
    title: company.name,
    description: truncate(
      `Игры компании ${company.name}: что она разработала и издала, её франшизы и даты выхода.`
    ),
  };
}

export default async function CompanyPage({ params, searchParams }: CompanyPageProps) {
  const { slug } = await params;
  const filters = convertUrlToFilter(await searchParams);
  const [company, allGames] = await Promise.all([
    getCompanyBySlug(slug),
    getGamesByCompany(slug),
  ]);

  if (!company) {
    notFound();
  }

  // Франшизы берём из всех игр компании, чтобы список в фильтре не зависел от других условий
  const seriesBySlug = new Map<string, TCompanySeries>();
  for (const game of allGames) {
    for (const { slug: seriesSlug, name } of game.series) {
      const item = seriesBySlug.get(seriesSlug) ?? {
        slug: seriesSlug,
        name,
        developer: false,
        publisher: false,
      };
      item.developer ||= game.developer;
      item.publisher ||= game.publisher;
      seriesBySlug.set(seriesSlug, item);
    }
  }
  const series = [...seriesBySlug.values()].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  const igdbFilters = getIgdbFilters(filters);
  const games = sortByReleaseDateDesc(
    allGames.filter(
      (game) =>
        matchesIgdbFilters(game, igdbFilters) &&
        matchesName(game.name, filters.name) &&
        (filters.series.length === 0 ||
          game.series.some(({ slug: seriesSlug }) =>
            filters.series.includes(seriesSlug)
          ))
    ),
    (game) => game.first_release_date
  ).map(({ id, name, slug: gameSlug, cover, developer, publisher, first_release_date }) => ({
    id,
    name,
    slug: gameSlug,
    cover,
    developer,
    publisher,
    releaseDate: first_release_date,
  }));

  // IGDB отдаёт страну числовым кодом ISO 3166-1
  const countryName = company.country
    ? countries.getName(String(company.country), "ru")
    : undefined;

  return (
    <>
      <PageHeading>{company.name}</PageHeading>
      <PageSection>
        <div className={styles.info}>
          {company.logo && (
            <div className={styles.logo_container}>
              <Image
                className={styles.logo}
                alt={`Логотип ${company.name}`}
                width="328"
                height="328"
                src={buildImageUrl(company.logo.imageId, "1080p")}
                sizes="(max-width: 767px) 112px, 208px"
                quality={IMAGE_QUALITY}
              />
            </div>
          )}

          <ul className={styles.facts}>
            {countryName && (
              <Fact variant="text" title="Страна" content={countryName} />
            )}
            {company.status !== undefined && (
              <Fact
                variant="text"
                title="Статус"
                content={COMPANY_STATUSES[company.status]}
              />
            )}
            {company.previousNames.length > 0 && (
              <Fact
                variant="chips"
                title="Прежнее название"
                content={company.previousNames.map((previous) => ({
                  variant: "internal" as const,
                  href: `${PUBLIC_ROUTES.COMPANIES}${previous.slug}`,
                  children: previous.name,
                }))}
              />
            )}
            {company.renamedTo && (
              <Fact
                variant="chips"
                title="Новое название"
                content={[
                  {
                    variant: "internal",
                    href: `${PUBLIC_ROUTES.COMPANIES}${company.renamedTo.slug}`,
                    children: company.renamedTo.name,
                  },
                ]}
              />
            )}
            {company.createdAt && (
              <Fact
                variant="text"
                title="Основана"
                content={convertDate(company.createdAt)}
              />
            )}
            {company.parent && (
              <Fact
                variant="chips"
                title="Родительская компания"
                content={[
                  {
                    variant: "internal",
                    href: `${PUBLIC_ROUTES.COMPANIES}${company.parent.slug}`,
                    children: company.parent.name,
                  },
                ]}
              />
            )}
            {company.children.length > 0 && (
              <Fact
                variant="chips"
                title="Дочерние компании"
                content={company.children.map((child) => ({
                  variant: "internal" as const,
                  href: `${PUBLIC_ROUTES.COMPANIES}${child.slug}`,
                  children: child.name,
                }))}
              />
            )}
          </ul>
        </div>
      </PageSection>

      <PageSection heading="Игры">
        <CompanyGames games={games} series={series} />
      </PageSection>
    </>
  );
}
