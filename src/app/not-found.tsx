import type { Metadata } from "next";
import PageNotFound from "@/widgets/PageNotFound/PageNotFound";

export const metadata: Metadata = {
  title: "Страница не найдена",
  description: "Такой страницы не существует. Вернитесь на главную XP Journal.",
};

const NotFound = () => {
  return (
    <PageNotFound />
  );
};

export default NotFound;