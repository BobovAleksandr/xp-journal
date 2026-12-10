import Button from "@/shared/components/Button/Button";
import FilterIcon from "@/shared/assets/funnel.svg";

// Кнопка «Фильтры» до гидратации: тот же вид и размер, что у настоящей (панель требует searchParams)
const GamesFilterSkeleton = () => {
  return (
    <div>
      <Button variant="outline" icon={FilterIcon} collapseLabel tabIndex={-1} aria-hidden="true">
        Фильтры
      </Button>
    </div>
  );
};

export default GamesFilterSkeleton;
