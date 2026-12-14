import { motion } from 'framer-motion';
import { CATEGORIES, Category } from '../../../shared/types';
import { CATEGORY_THEME } from '../utils/categories';

export interface CategoryFilterProps {
  activeCategories: Set<Category>;
  onToggle: (category: Category) => void;
}

export function CategoryFilter({ activeCategories, onToggle }: CategoryFilterProps) {
  return (
    <div className="shrink-0 space-y-1.5 border-t border-zinc-200 pt-2.5 dark:border-zinc-800/80">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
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
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? `${theme.bg} ${theme.border} ${theme.text}`
                  : 'border-zinc-200 bg-zinc-50 text-zinc-400 hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:text-zinc-500 dark:hover:border-zinc-700'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? theme.dot : 'bg-zinc-400 dark:bg-zinc-600'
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
