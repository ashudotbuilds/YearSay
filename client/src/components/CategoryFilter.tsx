import { motion } from 'framer-motion';
import { CATEGORIES, Category } from '../../../shared/types';
import { CATEGORY_THEME } from '../utils/categories';

export interface CategoryFilterProps {
  activeCategories: Set<Category>;
  onToggle: (category: Category) => void;
}

export function CategoryFilter({ activeCategories, onToggle }: CategoryFilterProps) {
  return (
    <div className="shrink-0 space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800/80">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        Show
      </div>
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((category) => {
          const isActive = activeCategories.has(category);
          const theme = CATEGORY_THEME[category];

          return (
            <motion.button
              key={category}
              type="button"
              onClick={() => onToggle(category)}
              whileTap={{ scale: 0.97 }}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-600 ${
                isActive
                  ? `${theme.bg} ${theme.border} ${theme.text}`
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? theme.dot : 'bg-zinc-300 dark:bg-zinc-600'
                }`}
              />
              <span>{category}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
