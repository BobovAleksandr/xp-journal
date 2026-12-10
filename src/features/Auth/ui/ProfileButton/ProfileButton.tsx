import Button from "@/shared/components/Button/Button";
import styles from "./ProfileButton.module.scss";
import cn from "classnames";
import userIcon from "../assets/icons/user.svg";

type ProfileButtonProps = {
  className?: string;
  onClick?: () => void;
};

const ProfileButton = ({ onClick, className }: ProfileButtonProps) => {
  return (
    <Button
      variant="default"
      icon={userIcon}
      collapseLabel
      onClick={onClick}
      className={cn(styles.profile_button, className)}
    >
      Профиль
    </Button>
  );
};

export default ProfileButton;
