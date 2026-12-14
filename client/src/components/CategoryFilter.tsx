import { motion } from 'framer-motion';
import { CATEGORIES, Category } from '../../../shared/types';
import { CATEGORY_THEME } from '../utils/categories';

export interface CategoryFilterProps {
  activeCategories: Set<Category>;
  onToggle: (category: Category) => void;
}

export function CategoryFilter({ activeCategories, onToggle }: CategoryFilterProps) {
  return (
    <div className="space-y-2.5">
      <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
        Show
      </div>
      <div className="flex flex-wrap gap-2">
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
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? `${theme.bg} ${theme.border} ${theme.text}`
                  : 'border-zinc-800 bg-zinc-900/50 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? theme.dot : 'bg-zinc-600'
                }`}
              />
              {category}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
