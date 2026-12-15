
import { Camera, Send, Play, ArrowUpLeft, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import Logo from '../../assets/logo.svg?react';

const footerLinks = [
  {
    title: 'مدارس',
    links: [
      { label: 'جستجوی مدارس', href: '/schools' },
      { label: 'مقایسه مدارس', href: '/compare' },
    ],
  },
  {
    title: 'درباره کاما',
    links: [
      { label: 'داستان ما', href: '/about-us' },
      { label: 'حریم خصوصی', href: '/privacy' },
    ],
  },
];

const socialLinks = [
  { label: 'اینستاگرام', href: '#instagram', Icon: Camera },
  { label: 'تلگرام', href: '#telegram', Icon: Send },
  { label: 'یوتیوب', href: '#youtube', Icon: Play },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function Footer() {
  return (
    <motion.footer
      dir="rtl"
      className="relative mt-16 w-full overflow-hidden bg-primary text-primary-foreground"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {/* Decorative Background */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute -left-32 -top-32
          size-96 rounded-full bg-white/5 blur-3xl
        "
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Main Footer */}
        <motion.div
          className="
            grid gap-10 py-14
            sm:grid-cols-2
            lg:grid-cols-4
            lg:gap-12
          "
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
        >
          {/* Brand */}
          <motion.div variants={itemVariants}>
            <a
              href="/"
              aria-label="صفحه اصلی کاما"
              className="inline-flex"
            >
              <Logo className="h-14 w-20 brightness-0 invert" />
            </a>

            <p className="mt-4 max-w-xs text-sm leading-8 text-primary-foreground/75">
              انتخاب مدرسه، با آگاهی و اطمینان.
              <br />
              مسیری شفاف برای آینده‌ای روشن‌تر.
            </p>
          </motion.div>

          {/* Navigation Groups */}
          {footerLinks.map((group) => (
            <motion.div
              key={group.title}
              variants={itemVariants}
            >
              <h2 className="mb-5 text-base font-bold">
                {group.title}
              </h2>

              <ul className="space-y-4">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="
                        inline-flex items-center gap-2
                        text-sm text-primary-foreground/70
                        transition-colors duration-200
                        hover:text-primary-foreground
                      "
                    >
                      {link.label}
                      <ArrowUpLeft
                        className="
                          size-3 opacity-0
                          transition-all duration-200
                          group-hover:opacity-100
                        "
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

          {/* Support & Social */}
          <motion.div variants={itemVariants}>
            <h2 className="mb-5 text-base font-bold">
              پشتیبانی
            </h2>

            <a
              href="mailto:info@kama.ir"
              className="
                inline-flex text-sm text-primary-foreground/70
                transition-colors duration-200
                hover:text-primary-foreground
              "
            >
              تماس با ما
            </a>

            <div className="mt-7">
              <p className="mb-4 text-xs text-primary-foreground/60">
                ما را در شبکه‌های اجتماعی دنبال کنید
              </p>

              <div className="flex items-center gap-3">
                {socialLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="
                      flex size-10 items-center justify-center
                      rounded-xl border border-white/15
                      bg-white/5 text-primary-foreground/80
                      transition-all duration-300
                      hover:-translate-y-1
                      hover:border-white/30
                      hover:bg-white/15
                      hover:text-white
                    "
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom Bar */}
        <div
          className="
            flex flex-col items-center justify-between
            gap-4 border-t border-white/15
            py-6 text-xs text-primary-foreground/60
            sm:flex-row
          "
        >
          <p>
            © {new Date().getFullYear()} کاما. تمامی حقوق محفوظ است.
          </p>

          <p className="flex items-center gap-1.5">
            ساخته شده با
            <Heart className="size-3 fill-current text-rose-300" />
            برای آینده آموزش
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
