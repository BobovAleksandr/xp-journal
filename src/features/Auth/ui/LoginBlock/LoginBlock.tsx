"use client";

import Button from "@/shared/components/Button/Button";
import {
  AUTH_ONLY_ROUTES,
  GUEST_ONLY_ROUTES,
  PUBLIC_ROUTES,
} from "@/app/constants";
import personIcon from "./../assets/icons/person.svg";
import ProfileButton from "../ProfileButton/ProfileButton";
import ProfileMenuHeader from "../ProfileMenuHeader/ProfileMenuHeader";
import Dropdown from "@/shared/components/Dropdown/Dropdown";
import MenuItem from "@/shared/components/MenuItem/MenuItem";
import LogoutIcon from "@/shared/assets/arrow-right-from-square.svg";
import StarIcon from "@/shared/assets/star.svg";
import GearIcon from "@/shared/assets/gear.svg";
import { createAuthClient } from "better-auth/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type LoginBlockProps = {
  user?: {
    name?: string;
    image?: string | null;
  };
};

const client = createAuthClient();

const LoginBlock = ({ user }: LoginBlockProps) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();
  const currentName = user?.name || "Пользователь";

  const handleLogout = () => {
    client.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push(PUBLIC_ROUTES.HOME);
          router.refresh();
        },
      },
    });
  };

  return (
    <>
      {!user ? (
        <Button
          variant="light"
          as="internalLink"
          href={GUEST_ONLY_ROUTES.LOGIN}
          icon={personIcon}
        >
          Войти
        </Button>
      ) : (
        <Dropdown
          isOpen={dropdownOpen}
          onToggle={setDropdownOpen}
          sheetTitle="Профиль"
          trigger={<ProfileButton />}
        >
          <ProfileMenuHeader name={currentName} userImage={user.image} />
          <MenuItem as="link" href={AUTH_ONLY_ROUTES.MY_GAMES} icon={StarIcon} onClick={() => setDropdownOpen(false) }>
            Мои игры
          </MenuItem>
          <MenuItem as="link" href={AUTH_ONLY_ROUTES.SETTINGS} icon={GearIcon} onClick={() => setDropdownOpen(false) }>
            Настройки
          </MenuItem>
          <MenuItem as="button" onClick={handleLogout} icon={LogoutIcon}>
            Выйти
          </MenuItem>
        </Dropdown>
      )}
    </>
  );
};

export default LoginBlock;
