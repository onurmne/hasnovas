import { en } from './en';
import { tr } from './tr';
import type { Language } from '../types';

export type TranslationSchema = typeof en;

export const translations: Record<Language, TranslationSchema> = {
  en,
  tr,
};
