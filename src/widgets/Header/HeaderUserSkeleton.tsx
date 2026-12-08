import styles from "./HeaderUserSkeleton.module.scss";

const HeaderUserSkeleton = () => {
  return (
    <div className={styles.skeleton} aria-hidden="true">
      <span className={styles.avatar} />
      <span className={styles.name} />
    </div>
  );
};

export default HeaderUserSkeleton;
