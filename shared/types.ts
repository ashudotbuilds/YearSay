export type Category = 'Work' | 'Learning' | 'Health' | 'Travel' | 'Personal';

export const CATEGORIES: Category[] = ['Work', 'Learning', 'Health', 'Travel', 'Personal'];

export interface DayTask {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: Category;
  slot: 1 | 2;
  completed: boolean;
}

export interface QuarterlyGoal {
  id: string;
  year: number;
  quarter: 1 | 2 | 3 | 4;
  title: string;
  completed: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
