import { motion } from 'framer-motion';
import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  glow?: boolean;
  gradient?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, hover, glow, gradient, children, ...props }, ref) => {
    const base = 'rounded-2xl border border-white/8 bg-white/4 backdrop-blur-sm overflow-hidden';

    if (hover) {
      return (
        <motion.div
          ref={ref}
          whileHover={{ y: -4 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className={cn(base, glow && 'glow-orange', gradient && 'border-gradient', className)}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(base, glow && 'glow-orange', gradient && 'border-gradient', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export function CardGlass({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-2xl glass border border-white/8 overflow-hidden', className)}
      {...props}
    >
      {children}
    </div>
  );
}
