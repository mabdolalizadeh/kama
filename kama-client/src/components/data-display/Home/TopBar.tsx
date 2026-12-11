import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { User } from '@phosphor-icons/react';
import Logo from '../../../assets/logo.svg?react';
import Button from '../../common/Button';
import BackendStatus from '../../feedback/BackendStatus';

interface TopBarProps {
  active: string;
}

const pages = [
  { text: 'مدارس', link: '/schools', alias: 'school' },
  { text: 'مقایسه', link: '/compare', alias: 'compare' },
  { text: 'درباره ما', link: '/about-us', alias: 'about' },
];

export default function TopBar({ active }: TopBarProps) {
  const navigate = useNavigate();

  return (
    <motion.header
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="flex w-full items-center justify-between gap-2 py-3 px-8 sm:gap-3"
    >
      <div className="flex min-w-0 items-center justify-between gap-3 sm:gap-8">
        <motion.button
          type="button"
          aria-label="صفحهٔ اصلی کاما"
          initial="rest"
          whileHover="hover"
          whileTap="tap"
          variants={{
            rest: { scale: 1 },
            hover: { scale: 1.04 },
            tap: { scale: 0.96 },
          }}
          onClick={() => navigate('/')}
          className="relative grid size-15 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <motion.span
            aria-hidden="true"
            variants={{
              rest: { clipPath: 'circle(0% at 0% 100%)' },
              hover: { clipPath: 'circle(150% at 0% 100%)' },
            }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 rounded-full bg-accent"
          />
          <Logo aria-hidden="true" className="relative z-10 size-11" />
        </motion.button>

        <ul className="flex items-center gap-2 sm:gap-8">
          {pages.map((page) => (
            <motion.li
              key={page.link}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(page.link)}
              aria-current={active === page.link || active === page.text ? 'page' : undefined}
              className={
                'cursor-pointer whitespace-nowrap text-xs font-bold transition-colors duration-150 hover:text-accent sm:text-sm ' +
                (active === page.link || active === page.text || active === page.alias ? 'text-accent' : 'text-primary')
              }
            >
              {page.text}
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-3">
        <BackendStatus />
        <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
          <Button aria-label="ثبت نام یا ورود" className="shrink-0 gap-2 px-3 sm:px-4">
            <User aria-hidden="true" size={18} weight="regular" />
            <span className="hidden sm:inline">ثبت نام | ورود</span>
          </Button>
        </motion.div>
      </div>
    </motion.header>
  );
}
