'use client';

import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export function Card({
  children,
  hoverEffect = false,
  className = '',
  ...props
}: CardProps) {
  const baseStyle = 'rounded-xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 p-6 shadow-sm text-slate-900 dark:text-slate-50 transition-all duration-300';
  const hoverStyle = hoverEffect ? 'hover:shadow-md hover:border-slate-200 dark:hover:border-slate-800' : '';

  return (
    <div
      className={`${baseStyle} ${hoverStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
