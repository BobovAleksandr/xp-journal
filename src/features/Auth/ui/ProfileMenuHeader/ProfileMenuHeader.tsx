import Image from "next/image";
import { IMAGE_QUALITY } from "@/shared/utils/imageQuality";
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
          quality={IMAGE_QUALITY}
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
