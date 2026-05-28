import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex items-start justify-between gap-6 border-b border-line-soft pb-5 mb-6',
        className,
      )}
    >
      <div className="flex-1 min-w-0">
        {eyebrow && <div className="text-stamp text-mcfc-blue-bright mb-1.5">{eyebrow}</div>}
        <h1 className="leading-tight">{title}</h1>
        {description && (
          <p className="text-ink-muted text-sm mt-1.5 max-w-[68ch]">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}
