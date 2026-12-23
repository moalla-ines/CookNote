import { CloudOff } from 'lucide-react-native';
import { EmptyState } from './EmptyState';

export interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

// État d'erreur : même mise en page que l'état vide, avec un bouton Réessayer.
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return <EmptyState icon={CloudOff} title="Oups…" message={message} actionLabel="Réessayer" onAction={onRetry} />;
}
