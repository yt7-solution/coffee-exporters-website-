import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary-light' | 'secondary-dark';

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  onClick?: () => void;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-gold text-espresso border-2 border-gold hover:bg-gold/90 active:bg-gold/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
  'secondary-light':
    'bg-transparent text-espresso border-2 border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso',
  'secondary-dark':
    'bg-transparent text-cream border-2 border-cream hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
};

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  className,
  onClick,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] px-6 py-3 text-base font-bold tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-150',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </Link>
  );
}
