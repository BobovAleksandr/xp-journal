import SearchInput from "@/shared/components/SearchInput/SearchInput";
import styles from "./Header.module.scss";
import cn from "classnames";
import Logo from "@/shared/components/Logo/Logo";
import { memo, Suspense } from "react";
import GamesFilter from "@/features/GamesFilter/ui/GamesFilter/GamesFilter";
import GamesFilterSkeleton from "@/features/GamesFilter/ui/GamesFilter/GamesFilterSkeleton";
import HeaderUser from "./HeaderUser";
import HeaderUserSkeleton from "./HeaderUserSkeleton";

type HeaderProps = {
  className?: string;
};

const Header = ({ className }: HeaderProps) => {
  return (
    <header className={cn(styles.header, className)}>
      <div className={styles.hedaer_wrapper}>
        <Logo />
        <div className={styles.search}>
          <SearchInput />
        </div>
        <div className={styles.actions}>
          <Suspense fallback={<GamesFilterSkeleton />}>
            <GamesFilter />
          </Suspense>
          <Suspense fallback={<HeaderUserSkeleton />}>
            <HeaderUser />
          </Suspense>
        </div>
      </div>
    </header>
  );
};

export default memo(Header);
