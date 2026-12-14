import { Category } from '../../../shared/types';

export interface CategoryTheme {
  dot: string;
  bg: string;
  border: string;
  text: string;
}

export const CATEGORY_THEME: Record<Category, CategoryTheme> = {
  Work: {
    dot: 'bg-[#2F6FB3] dark:bg-[#8CC8F8]',
    bg: 'bg-[#D6ECFA] dark:bg-[#6BB6F5]/16',
    border: 'border-[#2F6FB3]/50 dark:border-[#8CC8F8]/45',
    text: 'text-[#1B497A] dark:text-[#8CC8F8]',
  },
  Learning: {
    dot: 'bg-[#7D52B3] dark:bg-[#C8A8F8]',
    bg: 'bg-[#EADCF5] dark:bg-[#B58DF2]/16',
    border: 'border-[#7D52B3]/50 dark:border-[#C8A8F8]/45',
    text: 'text-[#51317D] dark:text-[#C8A8F8]',
  },
  Health: {
    dot: 'bg-[#267B52] dark:bg-[#82DFB0]',
    bg: 'bg-[#D7EFE2] dark:bg-[#5FD199]/16',
    border: 'border-[#267B52]/50 dark:border-[#82DFB0]/45',
    text: 'text-[#1B593B] dark:text-[#82DFB0]',
  },
  Travel: {
    dot: 'bg-[#B57816] dark:bg-[#F5D47A]',
    bg: 'bg-[#FCEBA8] dark:bg-[#EDC253]/16',
    border: 'border-[#B57816]/50 dark:border-[#F5D47A]/45',
    text: 'text-[#7A4E0B] dark:text-[#F5D47A]',
  },
  Personal: {
    dot: 'bg-[#C4455C] dark:bg-[#F59CA9]',
    bg: 'bg-[#FADCE0] dark:bg-[#EB7C8D]/16',
    border: 'border-[#C4455C]/50 dark:border-[#F59CA9]/45',
    text: 'text-[#8A293B] dark:text-[#F59CA9]',
  },
};
