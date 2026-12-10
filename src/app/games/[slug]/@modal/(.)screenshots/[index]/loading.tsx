import Loader from "@/shared/components/Loader/Loader";

// Пока сервер отдаёт список скриншотов, поверх страницы сразу появляется затемнение с индикатором
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Загрузка скриншота"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "grid",
        placeItems: "center",
        background: "rgb(0 0 0 / 0.7)",
      }}
    >
      <Loader size={32} />
    </div>
  );
}
