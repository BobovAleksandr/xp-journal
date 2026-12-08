import Loader from '../Loader/Loader';
import styles from './PageLoader.module.scss';
import cn from 'classnames';

type PageLoaderProps = {
  className?: string;
};

const PageLoader = ({ className }: PageLoaderProps) => {
  return (
    <div data-testid="page-loader" className={cn(styles.pageLoader, className)}>
      <Loader size={64}/>
    </div>
  );
};

export default PageLoader;