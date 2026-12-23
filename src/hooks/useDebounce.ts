import { useEffect, useState } from 'react';

// Renvoie "value" seulement quand elle n'a pas changé pendant "delayMs".
// Pendant la frappe, la recherche n'est donc lancée qu'une fois, à la fin.
export function useDebounce<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // Nouvelle frappe avant la fin du délai : on annule le minuteur précédent.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
