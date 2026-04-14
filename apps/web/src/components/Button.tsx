'use client';

import { motion } from 'framer-motion';
import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ variant = 'primary', ...props }: ButtonProps) {
  const variants = {
    primary:
      'bg-gradient-to-r from-primary to-secondary text-white shadow-glow shadow-primary/20',
    secondary:
      'bg-surface-elevated text-text border border-border',
    outline:
      'bg-transparent border border-primary/50 text-primary',
    ghost: 'bg-transparent text-text-muted hover:text-text',
  };

  return (
    <motion.button
      {...props as any}
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98, y: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg px-5 py-2.5 text-sm font-bold tracking-wide transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${props.className ?? ''}`}
    />
  );
}
