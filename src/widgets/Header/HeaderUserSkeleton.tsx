import Button from "@/shared/components/Button/Button";
import styles from "./HeaderUserSkeleton.module.scss";

// Настоящая кнопка профиля, внутри которой скелетоны аватара и имени
const HeaderUserSkeleton = () => {
  return (
    <Button
      variant="default"
      className={styles.button}
      aria-hidden="true"
      tabIndex={-1}
    >
      <span className={styles.avatar} />
      <span className={styles.name_slot}>
        <span className={styles.name} />
      </span>
    </Button>
  );
};

export default HeaderUserSkeleton;
