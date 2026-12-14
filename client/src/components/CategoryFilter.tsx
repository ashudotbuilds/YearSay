import { motion } from 'framer-motion';
import { CATEGORIES, Category } from '../../../shared/types';
import { CATEGORY_THEME } from '../utils/categories';

export interface CategoryFilterProps {
  activeCategories: Set<Category>;
  onToggle: (category: Category) => void;
}

export function CategoryFilter({ activeCategories, onToggle }: CategoryFilterProps) {
  return (
    <div
      data-tour="category-filter"
      className="shrink-0 space-y-2 border-t border-[var(--rule-subtle)] pt-3"
    >
      <div className="font-hand text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
        Show
      </div>
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((category, index) => {
          const isActive = activeCategories.has(category);
          const theme = CATEGORY_THEME[category];
          const radiusClass = `sketch-radius-${index % 4}`;

          return (
            <motion.button
              key={category}
              type="button"
              onClick={() => onToggle(category)}
              whileTap={{ scale: 0.97 }}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 ${radiusClass} ${
                isActive
                  ? `${theme.bg} ${theme.border} ${theme.text} sketch-shadow-sm`
                  : 'border-[var(--rule-strong)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--accent)]/50 hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? theme.dot : 'bg-[var(--ink-muted)]/50'
                }`}
              />
              <span className="font-hand">{category}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
