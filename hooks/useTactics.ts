/**
 * useTactics — Acciones de Tácticas, Tareas y Presets
 * Consumer: useLifeGame.ts (no cambiar importaciones externas)
 */

import { SimpleTaskBlock, SimpleTaskItem, TaskCategory, TaskPreset, TacticStage, VigorWindow, RecurrenceConfig } from '../types';
import { SoundService } from '../services/soundService';
import { ConfettiService } from '../services/confettiService';
import { DayLogEntry, GameRules } from '../types';

interface TacticsSetState {
  (updater: (prev: any) => any): void;
}

interface TacticsContext {
  setState: TacticsSetState;
  taskBlocks: SimpleTaskBlock[];
  taskPresets: TaskPreset[];
  timeAgenda: any[];
  gameRules: GameRules;
  updateIdentity: (change: number) => void;
  createLog: (text: string, category: 'HABIT' | 'TACTIC' | 'FINANCE' | 'SYSTEM', type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL', pts?: number) => any;
}

const WEB_PROJECT_STAGES = [
  { name: '1 · Briefing', emoji: '🟦', tasks: ['Conversación inicial con cliente', 'Capturar referencias visuales', 'Definir tipo de web, secciones, funcionalidades', 'Anotar deadline tentativo', 'Crear ficha del cliente en la app'] },
  { name: '2 · Maqueta HTML', emoji: '🟨', tasks: ['Generar maqueta visual con IA', 'Exportar como HTML estático', 'Enviar archivo HTML por WhatsApp', 'Si cliente pide cambios aquí → "lo anoto al confirmar pago"'] },
  { name: '3 · Cotización', emoji: '🟧', tasks: ['Enviar mensaje de scope', 'Enviar cotización con precio', 'Esperar aprobación + 50% inicial', 'Confirmar pago recibido'] },
  { name: '4 · Producción', emoji: '🟩', tasks: ['--- Configuración Inicial ---', 'Empezar con contenido dummy', '--- Secciones & Features (Sincronizado) ---', 'Deploy de progreso a Vercel', 'Enviar link de Vercel al cliente'] },
  { name: '5 · Revisión 1', emoji: '🟪', tasks: ['Cliente revisa funcionalidades', 'Recopilar cambios funcionales en bloque', 'Si pide algo fuera del scope → aplicar plantilla de extras', 'Aplicar cambios en un solo prompt'] },
  { name: '6 · Revisión 2', emoji: '🟫', tasks: ['Cliente prueba la versión revisada', 'Últimos ajustes funcionales', 'Cliente firma OK funcional'] },
  { name: '7 · Contenido', emoji: '🟥', tasks: ['Cliente envía contenido final (textos, imágenes, logos)', 'Reemplazar dummy por contenido real', 'Cambios menores de texto/imagen únicamente', 'Confirmar aprobación final'] },
  { name: '8 · Entrega', emoji: '⬛', tasks: ['Configurar dominio en Hostinger/GoDaddy', 'Deploy final a dominio definitivo', 'Cobrar 50% restante', 'Traspasar accesos (GitHub, Vercel, Hostinger)', 'Marcar proyecto como "Entregado"'] }
];

const SCOPE_TEMPLATE = (projectName: string) => `# Documento de Scope: ${projectName}

## 🎯 OBJETIVOS DEL PROYECTO
- Propósito principal: 

## 📝 SECCIONES INCLUIDAS
(Escribe una sección por línea)
- Home
- Servicios

## ⚡ FUNCIONALIDADES CLAVE
(Escribe una funcionalidad por línea)
- Formulario de contacto
- WhatsApp flotante

## 📅 CRONOGRAMA TENTATIVO
- Inicio: ${new Date().toLocaleDateString()}
- Entrega Final: 

## 💰 CONDICIONES COMERCIALES
- Pago 1: 50% inicial (Recibido: [ ])
- Pago 2: 50% contra entrega (Recibido: [ ])

---
*Vinculado a la Táctica: ${projectName}*`;

export const createTacticsActions = (ctx: TacticsContext) => {
  const { setState, taskBlocks, taskPresets, timeAgenda, gameRules, updateIdentity, createLog } = ctx;

  return {
    addTacticBlock: (title: string, section: 'TODAY' | 'POSTPONED' | 'TOMORROW', category: TaskCategory, iconKey?: string, color?: string) => {
      const isWeb = category === 'PAGINAS WEBS';
      
      const newBlock: SimpleTaskBlock = {
        id: Date.now().toString(), 
        title, 
        section, 
        category, 
        iconKey: isWeb ? 'Globe' : iconKey, 
        color: isWeb ? 'blue' : color, 
        tasks: []
      };

      if (isWeb) {
        newBlock.stages = WEB_PROJECT_STAGES.map((s, idx) => ({
          id: `ws_${Date.now()}_${idx}`,
          name: s.name,
          emoji: s.emoji,
          allocatedHours: 2,
          tasks: s.tasks.map((t, tidx) => ({ id: `wt_${Date.now()}_${idx}_${tidx}`, text: t, isCompleted: false })),
          totalTimeSpent: 0,
          order: idx
        }));
      }

      setState(prev => {
        const nextState = { ...prev, taskBlocks: [...(prev.taskBlocks || []), newBlock] };
        
        if (isWeb) {
          const scopeNote = {
            id: `sn_${Date.now()}`,
            title: `📋 Scope: ${title}`,
            content: SCOPE_TEMPLATE(title),
            color: 'bg-blue-50',
            lastEdited: Date.now()
          };
          nextState.tacticalNotes = [scopeNote, ...(prev.tacticalNotes || [])];
        }
        
        return nextState;
      });

      updateIdentity(gameRules.pointsPerAddTactic || 0.5);
    },

    deleteTacticBlock: (id: string) =>
      setState(p => ({ ...p, taskBlocks: p.taskBlocks.filter((b: SimpleTaskBlock) => b.id !== id) })),

    hibernateBlock: (id: string) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) =>
          b.id === id ? { ...b, hibernated: !b.hibernated } : b
        )
      })),

    updateTacticBlock: (id: string, title: string, category: TaskCategory) =>
      setState(p => ({ ...p, taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => b.id === id ? { ...b, title, category } : b) })),

    updateFullTacticBlock: (id: string, title: string, category: string, icon: string, color: string, tasks: SimpleTaskItem[], dueDate?: number, stages?: TacticStage[]) => {
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== id) return b;
          return {
            ...b, title, category, iconKey: icon, color, tasks,
            dueDate,
            stages: stages !== undefined ? stages : (b.stages || []),
            lastInteraction: Date.now()
          };
        })
      }));
    },

    // --- DUE DATE ---
    updateBlockDueDate: (blockId: string, dueDate: number | undefined) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) =>
          b.id === blockId ? { ...b, dueDate } : b
        )
      })),

    // --- STAGES ---
    addTacticStage: (blockId: string, name: string, allocatedHours: number, color?: string, emoji?: string) => {
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          const stages = b.stages || [];
          const newStage: TacticStage = {
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            name, allocatedHours, tasks: [], totalTimeSpent: 0, order: stages.length,
            color: color || 'indigo',
            emoji: emoji || '📋'
          };
          return { ...b, stages: [...stages, newStage] };
        })
      }));
    },

    updateTacticStage: (blockId: string, stageId: string, updates: Partial<TacticStage>) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          return { ...b, stages: (b.stages || []).map(s => s.id === stageId ? { ...s, ...updates } : s) };
        })
      })),

    deleteTacticStage: (blockId: string, stageId: string) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          return { ...b, stages: (b.stages || []).filter(s => s.id !== stageId) };
        })
      })),

    // --- STAGE TASKS ---
    addTaskToStage: (blockId: string, stageId: string, text: string) => {
      const newTask: SimpleTaskItem = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        text, isCompleted: false
      };
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          return {
            ...b,
            stages: (b.stages || []).map(s =>
              s.id === stageId ? { ...s, tasks: [...s.tasks, newTask] } : s
            ),
            lastInteraction: Date.now()
          };
        })
      }));
    },

    deleteTaskFromStage: (blockId: string, stageId: string, taskId: string) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          return {
            ...b,
            stages: (b.stages || []).map(s =>
              s.id === stageId ? { ...s, tasks: s.tasks.filter(t => t.id !== taskId) } : s
            )
          };
        })
      })),

    toggleStageTask: (blockId: string, stageId: string, taskId: string) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          return {
            ...b,
            stages: (b.stages || []).map(s => {
              if (s.id !== stageId) return s;
              return {
                ...s,
                tasks: s.tasks.map(t =>
                  t.id === taskId
                    ? { ...t, isCompleted: !t.isCompleted, completedAt: !t.isCompleted ? Date.now() : undefined }
                    : t
                )
              };
            })
          };
        })
      })),

    // --- STAGE TIMER ---
    startStageTimer: (blockId: string, stageId: string) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          return {
            ...b,
            stages: (b.stages || []).map(s =>
              s.id === stageId && !s.activeTimerStart
                ? { ...s, activeTimerStart: Date.now() }
                : s
            )
          };
        })
      })),

    stopStageTimer: (blockId: string, stageId: string) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          return {
            ...b,
            stages: (b.stages || []).map(s => {
              if (s.id !== stageId || !s.activeTimerStart) return s;
              const elapsed = Math.floor((Date.now() - s.activeTimerStart) / 1000);
              return { ...s, totalTimeSpent: s.totalTimeSpent + elapsed, activeTimerStart: undefined };
            })
          };
        })
      })),

    addTacticTask: (blockId: string, text: string, categoryName?: string, categoryEmoji?: string, categoryColor?: string) => {
      const newTask: SimpleTaskItem = { 
        id: Date.now().toString(), 
        text, 
        isCompleted: false,
      };
      const pts = gameRules.pointsPerAddTactic || 1;
      
      setState(prev => {
        const blocks = prev.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          
          if (categoryName) {
            // Find or create stage
            const stages = [...(b.stages || [])];
            let stage = stages.find(s => s.name === categoryName);
            if (!stage) {
              stage = {
                id: `st_${Date.now()}`,
                name: categoryName,
                allocatedHours: 1,
                tasks: [newTask],
                totalTimeSpent: 0,
                order: stages.length,
                color: categoryColor || 'indigo',
                emoji: categoryEmoji || '📋'
              };
              stages.push(stage);
            } else {
              stage.tasks = [...stage.tasks, newTask];
            }
            return { ...b, stages, lastInteraction: Date.now() };
          } else {
            // Add to legacy/ungrouped tasks
            return { ...b, tasks: [...b.tasks, newTask], lastInteraction: Date.now() };
          }
        });

        return {
          ...prev,
          taskBlocks: blocks,
          dayLog: [...prev.dayLog, createLog(`Táctica añadida`, 'TACTIC', 'POSITIVE', pts)]
        };
      });
      updateIdentity(pts);
    },

    updateTask: (bid: string, tid: string, updates: Partial<SimpleTaskItem>) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) =>
          b.id === bid ? { ...b, tasks: b.tasks.map((t: SimpleTaskItem) => t.id === tid ? { ...t, ...updates } : t) } : b
        )
      })),

    deleteTask: (bid: string, tid: string) =>
      setState(p => ({
        ...p,
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) =>
          b.id === bid ? { ...b, tasks: b.tasks.filter((t: SimpleTaskItem) => t.id !== tid) } : b
        )
      })),

    moveBlock: (id: string, section: 'TODAY' | 'POSTPONED' | 'TOMORROW') =>
      setState(p => ({ 
        ...p, 
        taskBlocks: p.taskBlocks.map((b: SimpleTaskBlock) => 
          b.id === id 
            ? { 
                ...b, 
                section, 
                priorityType: (section === 'POSTPONED' || section === 'TOMORROW') ? undefined : b.priorityType, 
                priorityLevel: (section === 'POSTPONED' || section === 'TOMORROW') ? undefined : b.priorityLevel 
              } 
            : b
        ) 
      })),

    reorderBlocks: (fromId: string, toId: string) => {
      setState(p => {
        const blocks = [...p.taskBlocks];
        const fromIdx = blocks.findIndex((b: SimpleTaskBlock) => b.id === fromId);
        const toIdx = blocks.findIndex((b: SimpleTaskBlock) => b.id === toId);
        if (fromIdx === -1 || toIdx === -1) return p;
        const [removed] = blocks.splice(fromIdx, 1);
        blocks.splice(toIdx, 0, removed);
        return { ...p, taskBlocks: blocks };
      });
    },

    clearCompletedTasks: () => setState(p => ({ ...p, completedTasks: [] })),

    addNote: (title: string, content: string, color: string) => {
      setState(p => ({
        ...p,
        tacticalNotes: [{ id: Date.now().toString(), title, content, color, lastEdited: Date.now() }, ...p.tacticalNotes]
      }));
      updateIdentity(gameRules.pointsPerAddNote || 1);
    },

    updateNote: (id: string, content: string) => {
      setState(p => {
        const note = p.tacticalNotes.find((n: any) => n.id === id);
        if (!note) return p;

        const nextNotes = p.tacticalNotes.map((n: any) => n.id === id ? { ...n, content, lastEdited: Date.now() } : n);
        let nextBlocks = p.taskBlocks;

        // --- DYNAMIC SYNC FOR WEB PROJECTS ---
        if (note.title.startsWith('📋 Scope:')) {
          const projectName = note.title.replace('📋 Scope:', '').trim();
          const block = p.taskBlocks.find((b: SimpleTaskBlock) => b.title === projectName);
          
          if (block) {
            // Parse sections and features
            const lines = content.split('\n');
            const extractedItems: string[] = [];
            let inSyncZone = false;

            lines.forEach(line => {
              if (line.includes('📝 SECCIONES INCLUIDAS') || line.includes('⚡ FUNCIONALIDADES CLAVE')) {
                inSyncZone = true;
                return;
              }
              if (line.startsWith('##')) {
                inSyncZone = false;
              }

              if (inSyncZone && line.trim().startsWith('-')) {
                const item = line.replace('-', '').trim();
                if (item && !item.includes('...')) extractedItems.push(item);
              }
            });

            // Update Stage 4 (Producción)
            nextBlocks = p.taskBlocks.map((b: SimpleTaskBlock) => {
              if (b.id !== block.id) return b;
              const stages = (b.stages || []).map(s => {
                if (!s.name.includes('Producción')) return s;
                
                const existingTasks = s.tasks || [];
                const hardcodedStart = ['--- Configuración Inicial ---', 'Empezar con contenido dummy'];
                const hardcodedEnd = ['Deploy de progreso a Vercel', 'Enviar link de Vercel al cliente'];
                
                // Merge extracted items with hardcoded ones
                const finalTexts = [...hardcodedStart, ...extractedItems, ...hardcodedEnd];
                
                const newTasks = finalTexts.map((text, idx) => {
                  const existing = existingTasks.find(et => et.text === text);
                  return existing || { id: `dyn_${Date.now()}_${idx}`, text, isCompleted: false };
                });

                return { ...s, tasks: newTasks };
              });
              return { ...b, stages };
            });
          }
        }

        return { ...p, tacticalNotes: nextNotes, taskBlocks: nextBlocks };
      });
    },

    deleteNote: (id: string) =>
      setState(p => ({ ...p, tacticalNotes: p.tacticalNotes.filter((n: any) => n.id !== id) })),

    addCategory: (label: string, iconKey: string, color: string) =>
      setState(p => ({ ...p, taskCategories: [...p.taskCategories, { id: Date.now().toString(), label, iconKey, color }] })),

    updateCategory: (id: string, up: any) =>
      setState(p => ({ ...p, taskCategories: p.taskCategories.map((c: any) => c.id === id ? { ...c, ...up } : c) })),

    deleteCategory: (id: string) =>
      setState(p => ({ ...p, taskCategories: p.taskCategories.filter((c: any) => c.id !== id) })),

    // --- PRESETS ---
    savePreset: (title: string, category: string, iconKey: string, color: string, tasks: string[]) => {
      const preset: TaskPreset = { id: Date.now().toString(), title, category, iconKey, color, tasks };
      setState(prev => ({ ...prev, taskPresets: [...(prev.taskPresets || []), preset] }));
      SoundService.play('CLICK');
    },

    deletePreset: (id: string) =>
      setState(prev => ({ ...prev, taskPresets: (prev.taskPresets || []).filter((p: TaskPreset) => p.id !== id) })),

    applyPreset: (presetId: string, blockId: string) => {
      const preset = taskPresets?.find(p => p.id === presetId);
      if (!preset) return;
      const now = Date.now();
      const newTasks: SimpleTaskItem[] = preset.tasks.map((text, i) => ({
        id: `${now}_${i}`, text, isCompleted: false
      }));
      setState(prev => ({
        ...prev,
        taskBlocks: prev.taskBlocks.map((b: SimpleTaskBlock) =>
          b.id === blockId ? { ...b, tasks: [...b.tasks, ...newTasks] } : b
        )
      }));
      SoundService.play('CLICK');
    },

    // --- TIME BLOCKING (AGENDA) ---
    addToAgenda: (taskId: string, text: string, startTime: string, endTime: string, color?: string, emoji?: string, sourceBlockTitle?: string, stageId?: string, estimatedMinutes?: number, recurrence?: RecurrenceConfig, blockId?: string) => {
      setState(prev => ({
        ...prev,
        timeAgenda: [...(prev.timeAgenda || []), {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
          taskId, text, startTime, endTime, color, emoji, sourceBlockTitle,
          stageId, estimatedMinutes, recurrence, blockId,
          totalTimeSpent: 0
        }]
      }));
      SoundService.play('SUCCESS');
    },

    addBulkToAgenda: (items: any[]) => {
      setState(prev => ({
        ...prev,
        timeAgenda: [
          ...(prev.timeAgenda || []),
          ...items.map((it, i) => ({
            ...it,
            id: `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 4)}`,
            totalTimeSpent: it.totalTimeSpent ?? 0
          }))
        ]
      }));
      SoundService.play('SUCCESS');
    },

    removeFromAgenda: (id: string) => {
      setState(prev => ({
        ...prev,
        timeAgenda: (prev.timeAgenda || []).filter((a: any) => a.id !== id)
      }));
    },

    updateAgendaTask: (id: string, updates: any) => {
      setState(prev => ({
        ...prev,
        timeAgenda: (prev.timeAgenda || []).map((a: any) => a.id === id ? { ...a, ...updates } : a)
      }));
    },

    startAgendaTimer: (id: string) => {
      setState(prev => ({
        ...prev,
        timeAgenda: (prev.timeAgenda || []).map((a: any) =>
          a.id === id && !a.activeTimerStart
            ? { ...a, activeTimerStart: Date.now() }
            : a
        )
      }));
    },

    stopAgendaTimer: (id: string) => {
      setState(prev => ({
        ...prev,
        timeAgenda: (prev.timeAgenda || []).map((a: any) => {
          if (a.id !== id || !a.activeTimerStart) return a;
          const elapsed = Math.floor((Date.now() - a.activeTimerStart) / 1000);
          return { ...a, totalTimeSpent: (a.totalTimeSpent || 0) + elapsed, activeTimerStart: undefined };
        })
      }));
    },

    clearAgenda: () => {
      setState(prev => ({ ...prev, timeAgenda: [] }));
    },

    // --- VIGOR WINDOWS ---
    setVigorWindows: (windows: VigorWindow[]) => {
      setState(prev => ({ ...prev, vigorWindows: windows }));
    },

    // --- PRIORITIES ---
    setTaskPriority: (blockId: string, taskId: string, type: 'URGENT' | 'IMPORTANT' | null, level?: number) => {
      setState(p => {
        const newBlocks = p.taskBlocks.map((b: SimpleTaskBlock) => {
          // 1. First, clear this priority from ANY task in ANY block if we are setting a new one
          const cleanTasks = b.tasks.map((t: SimpleTaskItem) => {
            if (type && t.priorityType === type && t.priorityLevel === level) {
              return { ...t, priorityType: undefined, priorityLevel: undefined };
            }
            return t;
          });

          const cleanStages = (b.stages || []).map(s => ({
            ...s,
            tasks: s.tasks.map(t => {
              if (type && t.priorityType === type && t.priorityLevel === level) {
                return { ...t, priorityType: undefined, priorityLevel: undefined };
              }
              return t;
            })
          }));

          // 2. Now, apply the priority to the target task if this is the target block
          if (b.id !== blockId) return { ...b, tasks: cleanTasks, stages: cleanStages };

          const finalTasks = cleanTasks.map((t: SimpleTaskItem) => {
            if (t.id === taskId) {
              return { ...t, priorityType: type || undefined, priorityLevel: type ? level : undefined };
            }
            return t;
          });

          const finalStages = cleanStages.map(s => ({
            ...s,
            tasks: s.tasks.map(t => {
              if (t.id === taskId) {
                return { ...t, priorityType: type || undefined, priorityLevel: type ? level : undefined };
              }
              return t;
            })
          }));

          return { ...b, tasks: finalTasks, stages: finalStages };
        });

        return { ...p, taskBlocks: newBlocks };
      });
      SoundService.play('SUCCESS');
    },

    setBlockPriority: (blockId: string, type: 'URGENT' | 'IMPORTANT' | 'NORMAL' | null, level?: number) => {
      setState(p => {
        const newBlocks = p.taskBlocks.map((b: SimpleTaskBlock) => {
          if (type && b.priorityType === type && b.priorityLevel === level && b.id !== blockId) {
            return { ...b, priorityType: undefined, priorityLevel: undefined };
          }
          if (b.id === blockId) {
            return { ...b, priorityType: type || undefined, priorityLevel: type ? level : undefined };
          }
          return b;
        });
        return { ...p, taskBlocks: newBlocks };
      });
      SoundService.play('SUCCESS');
    },

    setPriorityOrder: (orderedBlockIds: string[]) => {
      setState(p => {
        const newBlocks = p.taskBlocks.map((b: SimpleTaskBlock) => {
          const idx = orderedBlockIds.indexOf(b.id);
          if (idx === -1) {
            return { ...b, priorityType: undefined, priorityLevel: undefined };
          }
          const level = idx + 1;
          let type: 'URGENT' | 'IMPORTANT' | 'NORMAL' = 'NORMAL';
          if (level <= 3) type = 'URGENT';
          else if (level <= 5) type = 'IMPORTANT';
          
          return { ...b, priorityType: type, priorityLevel: level, section: 'TODAY' };
        });
        return { ...p, taskBlocks: newBlocks };
      });
      SoundService.play('SUCCESS');
    },

    convertToWebProject: (blockId: string) => {
      if (!blockId) return;
      
      setState(prev => {
        const blocks = prev.taskBlocks || [];
        const block = blocks.find((b: SimpleTaskBlock) => String(b.id) === String(blockId));
        if (!block) return prev;

        const now = Date.now();
        const newStages = WEB_PROJECT_STAGES.map((s, idx) => ({
          id: `ws_${now}_${idx}`,
          name: s.name,
          emoji: s.emoji,
          allocatedHours: 2,
          tasks: s.tasks.map((t, tidx) => ({ id: `wt_${now}_${idx}_${tidx}`, text: t, isCompleted: false })),
          totalTimeSpent: 0,
          order: idx
        }));

        const scopeNote = {
          id: `sn_${now}`,
          title: `📋 Scope: ${block.title}`,
          content: SCOPE_TEMPLATE(block.title),
          color: 'bg-blue-50',
          lastEdited: now
        };

        const newBlocks = blocks.map((b: SimpleTaskBlock) => {
          if (String(b.id) === String(blockId)) {
            return { 
              ...b, 
              category: (b.category === 'GENERAL' || !b.category) ? 'PAGINAS WEBS' : b.category,
              iconKey: 'Globe', 
              color: 'blue', 
              stages: newStages,
              // Keep original section and priority for now to prevent 'disappearance'
            };
          }
          return b;
        });

        return {
          ...prev,
          taskBlocks: newBlocks,
          tacticalNotes: [scopeNote, ...(prev.tacticalNotes || [])]
        };
      });
      SoundService.play('SUCCESS');
    },

    moveTaskToSection: (blockId: string, taskId: string, targetSection: 'TODAY' | 'POSTPONED' | 'TOMORROW') => {
      setState(prev => {
        // 1. Find the source block and task
        const sourceBlock = prev.taskBlocks.find((b: SimpleTaskBlock) => b.id === blockId);
        if (!sourceBlock) return prev;

        let taskToMove: SimpleTaskItem | undefined;
        let stageName: string | undefined;
        let stageEmoji: string | undefined;
        let stageColor: string | undefined;

        // Try to find the task in ungrouped tasks
        const ungroupedTaskIdx = sourceBlock.tasks.findIndex(t => t.id === taskId);
        if (ungroupedTaskIdx !== -1) {
          taskToMove = sourceBlock.tasks[ungroupedTaskIdx];
        } else if (sourceBlock.stages) {
          // Try to find it in stages
          sourceBlock.stages.forEach(s => {
            const idx = s.tasks.findIndex(t => t.id === taskId);
            if (idx !== -1) {
              taskToMove = s.tasks[idx];
              stageName = s.name;
              stageEmoji = s.emoji;
              stageColor = s.color;
            }
          });
        }

        if (!taskToMove) return prev;

        // 2. Remove the task from the source block
        const nextBlocks = prev.taskBlocks.map((b: SimpleTaskBlock) => {
          if (b.id !== blockId) return b;
          return {
            ...b,
            tasks: b.tasks.filter(t => t.id !== taskId),
            stages: b.stages?.map(s => ({
              ...s,
              tasks: s.tasks.filter(t => t.id !== taskId)
            }))
          };
        });

        // 3. Find if there's an existing target block in targetSection with the same title & category
        let targetBlock = nextBlocks.find((b: SimpleTaskBlock) => 
          b.title === sourceBlock.title && 
          b.category === sourceBlock.category && 
          b.section === targetSection &&
          !b.hibernated
        );

        if (targetBlock) {
          // Ensure target block tasks array exists
          if (!targetBlock.tasks) targetBlock.tasks = [];
          
          if (stageName) {
            if (!targetBlock.stages) targetBlock.stages = [];
            let targetStage = targetBlock.stages.find(s => s.name === stageName);
            if (!targetStage) {
              targetStage = {
                id: `st_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                name: stageName,
                emoji: stageEmoji || '📋',
                color: stageColor || 'indigo',
                allocatedHours: 1,
                tasks: [],
                totalTimeSpent: 0,
                order: targetBlock.stages.length
              };
              targetBlock.stages.push(targetStage);
            }
            targetStage.tasks = [...targetStage.tasks, taskToMove];
          } else {
            targetBlock.tasks = [...targetBlock.tasks, taskToMove];
          }
        } else {
          // Create a new target block in targetSection
          const newBlockId = `tb_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
          targetBlock = {
            id: newBlockId,
            title: sourceBlock.title,
            section: targetSection,
            category: sourceBlock.category,
            iconKey: sourceBlock.iconKey,
            color: sourceBlock.color,
            tasks: stageName ? [] : [taskToMove],
            stages: stageName ? [
              {
                id: `st_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                name: stageName,
                emoji: stageEmoji || '📋',
                color: stageColor || 'indigo',
                allocatedHours: 1,
                tasks: [taskToMove],
                totalTimeSpent: 0,
                order: 0
              }
            ] : []
          };
          nextBlocks.push(targetBlock);
        }

        return {
          ...prev,
          taskBlocks: nextBlocks
        };
      });
      SoundService.play('SUCCESS');
    },
  };
};
