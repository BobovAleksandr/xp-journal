"use client";

import { useState } from "react";
import Button from "@/shared/components/Button/Button";
import IconButton from "@/shared/components/IconButton/IconButton";
import Dialog from "@/shared/components/Dialog/Dialog";
import NoteIcon from "@/shared/assets/note.svg";
import PencilIcon from "@/shared/assets/pencil.svg";
import { GAME_NOTE_MAX_LENGTH } from "@/entities/game/model/filterOptions";
import styles from "./GameNote.module.scss";

type GameNoteProps = {
  note: string;
  gameName?: string;
  // Сохраняет заметку; при ошибке бросает исключение, и окно остаётся открытым
  onSave: (note: string) => Promise<void>;
};

type NoteFormProps = {
  note: string;
  gameName?: string;
  onSave: (note: string) => Promise<void>;
  onClose: () => void;
};

// Форма живёт только пока окно открыто, поэтому черновик каждый раз стартует с сохранённого текста
const NoteForm = ({ note, gameName, onSave, onClose }: NoteFormProps) => {
  const [draft, setDraft] = useState(note);
  const [isSaving, setIsSaving] = useState(false);
  const [hasError, setHasError] = useState(false);

  const save = async (text: string) => {
    setIsSaving(true);
    setHasError(false);
    try {
      await onSave(text);
      onClose();
    } catch {
      setHasError(true);
      setIsSaving(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void save(draft);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <header className={styles.header}>
        <h2 className={styles.title}>{gameName ? `Заметка: ${gameName}` : "Заметка об игре"}</h2>
        <p className={styles.hint}>Видна только вам.</p>
      </header>
      <textarea
        className={styles.textarea}
        value={draft}
        maxLength={GAME_NOTE_MAX_LENGTH}
        rows={5}
        autoFocus
        placeholder="Коротко: за что понравилась, на чём остановились"
        onChange={(event) => setDraft(event.target.value)}
      />
      <div className={styles.footer}>
        <span className={styles.counter}>
          {draft.length} / {GAME_NOTE_MAX_LENGTH}
        </span>
        {note.length > 0 && (
          <button
            type="button"
            className={styles.delete}
            disabled={isSaving}
            onClick={() => void save("")}
          >
            Удалить заметку
          </button>
        )}
        {hasError && <span className={styles.error}>Не удалось сохранить, попробуйте ещё раз</span>}
        <div className={styles.actions}>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Отмена
          </Button>
          <Button variant="light" type="submit" loading={isSaving}>
            Сохранить
          </Button>
        </div>
      </div>
    </form>
  );
};

// Без заметки это кнопка «Добавить заметку». С заметкой — цитата с небольшой кнопкой «Изменить»:
// короткий текст не прячем, он сразу на виду рядом с оценкой. Редактирование идёт в окне
const GameNote = ({ note, gameName, onSave }: GameNoteProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasNote = note.length > 0;

  return (
    <>
      {hasNote ? (
        <figure className={styles.quote}>
          <blockquote className={styles.quote_text}>{note}</blockquote>
          <IconButton
            variant="small"
            icon={PencilIcon}
            className={styles.quote_edit}
            aria-label="Изменить заметку"
            title="Изменить заметку"
            onClick={() => setIsOpen(true)}
          />
        </figure>
      ) : (
        <IconButton
          variant="large"
          icon={NoteIcon}
          aria-label="Добавить заметку"
          title="Добавить заметку"
          onClick={() => setIsOpen(true)}
        />
      )}

      <Dialog sheet isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <NoteForm
          note={note}
          gameName={gameName}
          onSave={onSave}
          onClose={() => setIsOpen(false)}
        />
      </Dialog>
    </>
  );
};

export default GameNote;
