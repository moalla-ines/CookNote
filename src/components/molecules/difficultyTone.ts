import type { Difficulty } from '@/types';
import type { BadgeTone } from '@/components/atoms/Badge';

// Couleur du badge selon la difficulté. Record : TypeScript signale un oubli si on ajoute une difficulté.
export const difficultyTone: Record<Difficulty, BadgeTone> = {
  facile: 'success',
  moyen: 'warning',
  difficile: 'error',
};
