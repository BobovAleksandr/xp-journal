"use client";

import { useEffect, useState } from "react";
import {
  getReleaseNotices,
  markReleaseNoticeSeen,
  type TReleaseNoticeGame,
} from "@/shared/api/toDb/getReleaseNotices";
import ReleaseNoticeDialog from "./ReleaseNoticeDialog";

// Календарный день пользователя в виде YYYY-MM-DD (не UTC: «сегодня» считается по его часам)
function getLocalDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Оповещение о релизе: игра из «Хочу пройти», добавленная до выхода, уже вышла — при первом визите
// показываем окно с обложкой и ссылками (в день выхода или, если не заходили, «пока вас не было»).
// Что уже показано, хранится в базе: закрытие окна сбрасывает флаг игры
const ReleaseNotice = () => {
  const [queue, setQueue] = useState<TReleaseNoticeGame[]>([]);

  useEffect(() => {
    let isActive = true;

    getReleaseNotices(getLocalDate()).then((games) => {
      if (isActive) setQueue(games);
    });

    return () => {
      isActive = false;
    };
  }, []);

  const current = queue[0] ?? null;

  const handleClose = () => {
    if (!current) return;
    setQueue((prev) => prev.slice(1));
    // Не удалось сохранить — окно просто покажется при следующем визите
    markReleaseNoticeSeen(current.id).catch(() => {});
  };

  return <ReleaseNoticeDialog game={current} onClose={handleClose} />;
};

export default ReleaseNotice;
