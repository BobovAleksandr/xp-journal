import Image from "next/image";
import AvatarPlaceholder from "@/shared/assets/avatar-placeholder.svg";
import styles from "./ProfileMenuHeader.module.scss";

type ProfileMenuHeaderProps = {
  name: string;
  userImage?: string | null;
};

// Шапка меню профиля: аватар и имя, не кликается
const ProfileMenuHeader = ({ name, userImage }: ProfileMenuHeaderProps) => {
  return (
    <div className={styles.header}>
      {userImage ? (
        <Image
          src={userImage}
          alt={`Аватар пользователя ${name}`}
          width={40}
          height={40}
          className={styles.avatar}
        />
      ) : (
        <AvatarPlaceholder width={40} height={40} />
      )}
      <span className={styles.name}>{name}</span>
    </div>
  );
};

export default ProfileMenuHeader;
