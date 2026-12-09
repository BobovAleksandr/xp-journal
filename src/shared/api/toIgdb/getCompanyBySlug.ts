import { cacheLife, cacheTag } from "next/cache";
import { BASE_URL, ENDPOINTS } from "@/app/constants";
import { getIgdbHeaders, isValidSlug } from "./igdb";
import { TClientCompany, TCompanyLink, TIgdbCompany } from "@/entities/company/types";

async function queryCompanies<T>(body: string): Promise<T[]> {
  const response = await fetch(`${BASE_URL}${ENDPOINTS.COMPANIES_LIST}`, {
    method: "POST",
    headers: await getIgdbHeaders(),
    body,
  });

  if (!response.ok) {
    throw new Error("Ошибка получения данных о компании");
  }

  return response.json();
}

export default async function getCompanyBySlug(companySlug: string): Promise<TClientCompany | null> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(`company:${companySlug}`);

  try {
    if (!isValidSlug(companySlug)) return null;

    const [companies, children] = await Promise.all([
      queryCompanies<TIgdbCompany>(`
        fields name, country, logo.image_id, parent.slug, parent.name, created_at, status, changed_company_id;
        where slug = "${companySlug}";
        limit 1;
      `),
      queryCompanies<TIgdbCompany & { slug: string }>(`
        fields name, slug;
        where parent.slug = "${companySlug}";
        sort name asc;
        limit 100;
      `),
    ]);

    const company = companies[0];

    if (!company) return null;

    const { created_at, logo, changed_company_id, ...rest } = company;

    // Прежние названия: IGDB хранит ссылку со старой компании на новую, поэтому ищем в обратную сторону
    const [previousNames, renamedTo] = await Promise.all([
      queryCompanies<TCompanyLink & { slug: string }>(`
        fields name, slug;
        where changed_company_id = ${company.id};
        sort name asc;
        limit 20;
      `),
      changed_company_id
        ? queryCompanies<TCompanyLink>(`
            fields name, slug;
            where id = ${changed_company_id};
            limit 1;
          `)
        : Promise.resolve([]),
    ]);

    return {
      ...rest,
      createdAt: created_at,
      logo: logo ? { id: logo.id, imageId: logo.image_id } : undefined,
      children: children.map(({ id, name, slug }) => ({ id, name, slug })),
      previousNames: previousNames.map(({ id, name, slug }) => ({ id, name, slug })),
      renamedTo: renamedTo[0],
    };
  } catch (error) {
    throw new Error(`Ошибка получения данных о компании: ${(error as Error).message}`);
  }
}
