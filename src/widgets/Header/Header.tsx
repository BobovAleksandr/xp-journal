import SearchInput from "@/shared/components/SearchInput/SearchInput";
import styles from "./Header.module.scss";
import cn from "classnames";
import Logo from "@/shared/components/Logo/Logo";
import { memo, Suspense } from "react";
import GamesFilter from "@/features/GamesFilter/ui/GamesFilter/GamesFilter";
import HeaderUser from "./HeaderUser";

type HeaderProps = {
  className?: string;
};

const Header = ({ className }: HeaderProps) => {
  return (
    <header className={cn(styles.header, className)}>
      <div className={styles.hedaer_wrapper}>
        <Logo />
        <div className={styles.filters}>
          <SearchInput />
          <Suspense fallback={null}>
            <GamesFilter />
          </Suspense>
          <Suspense fallback={<div className={styles.user_placeholder} />}>
            <HeaderUser />
          </Suspense>
        </div>
      </div>
    </header>
  );
};

export default memo(Header);
