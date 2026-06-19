import { useState, useEffect, useRef } from 'react';
import { callClaude, isClaudeConfigured } from '../services/claudeService';

/**
 * Hook que dispara una llamada a Claude cuando `trigger` se vuelve true.
 * Retorna el insight, estado de carga y error.
 */
export const useAriaInsight = (
  trigger: boolean,
  systemPrompt: string,
  userMessage: string,
  maxTokens = 300
) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const prevTrigger = useRef(false);

  useEffect(() => {
    if (trigger && !prevTrigger.current && isClaudeConfigured()) {
      setInsight(null);
      setError(null);
      setIsLoading(true);

      callClaude({ systemPrompt, userMessage, maxTokens })
        .then(text => setInsight(text))
        .catch(err => setError(err?.message || 'Error al obtener insight'))
        .finally(() => setIsLoading(false));
    }

    if (!trigger) {
      // Reset cuando se cierra para que la próxima apertura dispare de nuevo
      setInsight(null);
      setError(null);
    }

    prevTrigger.current = trigger;
  }, [trigger, systemPrompt, userMessage, maxTokens]);

  return { insight, isLoading, error };
};
