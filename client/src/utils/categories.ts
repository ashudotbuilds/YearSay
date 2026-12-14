import { Category } from '../../../shared/types';

export interface CategoryTheme {
  dot: string;
  bg: string;
  border: string;
  text: string;
}

export const CATEGORY_THEME: Record<Category, CategoryTheme> = {
  Work: {
    dot: 'bg-blue-500 dark:bg-blue-400',
    bg: 'bg-blue-500/10 dark:bg-blue-500/15',
    border: 'border-blue-500/30',
    text: 'text-blue-700 dark:text-blue-300',
  },
  Learning: {
    dot: 'bg-violet-500 dark:bg-violet-400',
    bg: 'bg-violet-500/10 dark:bg-violet-500/15',
    border: 'border-violet-500/30',
    text: 'text-violet-700 dark:text-violet-300',
  },
  Health: {
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    border: 'border-emerald-500/30',
    text: 'text-emerald-700 dark:text-emerald-300',
  },
  Travel: {
    dot: 'bg-amber-500 dark:bg-amber-400',
    bg: 'bg-amber-500/10 dark:bg-amber-500/15',
    border: 'border-amber-500/30',
    text: 'text-amber-700 dark:text-amber-300',
  },
  Personal: {
    dot: 'bg-rose-500 dark:bg-rose-400',
    bg: 'bg-rose-500/10 dark:bg-rose-500/15',
    border: 'border-rose-500/30',
    text: 'text-rose-700 dark:text-rose-300',
  },
};
