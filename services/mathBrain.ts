
/**
 * EL CEREBRO MATEMÁTICO
 * Motor lógico para determinar accesibilidad, bloqueos y dependencias.
 */

interface CompletableItem {
  id: string;
  isCompleted: boolean; // mapped from 'completed' or 'isCompleted'
}

export const MathBrain = {
  
  /**
   * Determina si un elemento está bloqueado basándose en su prerrequisito.
   * AHORA SOPORTA LOGICA SECUENCIAL Y POR ID EXPLÍCITO.
   * @param item El elemento actual (Conquista, Fase, Tarea)
   * @param universe Lista de todos los elementos del mismo tipo para buscar el padre.
   * @param sequentialIndex (Opcional) Índice en el array para bloqueo secuencial (1, 2, 3...)
   */
  isLocked: (
    item: { id: string; prerequisiteId?: string }, 
    universe: CompletableItem[],
    sequentialIndex?: number
  ): boolean => {
    
    // 1. Verificación por ID Explícito (Dependencia Fuerte Manual)
    if (item.prerequisiteId) {
      const parent = universe.find(i => i.id === item.prerequisiteId);
      // Si existe el padre y NO está completo -> BLOQUEADO
      if (parent && !parent.isCompleted) {
        return true; 
      }
    }

    // 2. Verificación Secuencial (Si no hay requisito manual, usa el orden de la lista)
    // Si es el índice 0, siempre está desbloqueado.
    // Si es índice > 0, verifica si el anterior (index - 1) está completo.
    if (typeof sequentialIndex === 'number' && sequentialIndex > 0) {
       const prevItem = universe[sequentialIndex - 1];
       if (prevItem && !prevItem.isCompleted) {
          return true;
       }
    }

    // Si pasa todas las verificaciones
    return false;
  },

  /**
   * Calcula el progreso porcentual real basado en hitos completados
   */
  calculateProgress: (items: { completed: boolean }[]): number => {
    if (items.length === 0) return 0;
    const completed = items.filter(i => i.completed).length;
    return Math.round((completed / items.length) * 100);
  }
};
