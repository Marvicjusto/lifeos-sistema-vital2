import { useEffect, useRef, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../firebase';
import { SimpleTaskBlock, SimpleTaskItem, GameState } from '../types';
import { Dispatch, SetStateAction } from 'react';

const ACTIVE_STAGES = [
  'MAQUETA_OFERTADA',
  'MAQUETA_PENDIENTE',
  'MAQUETA_EN_PROCESO',
  'MAQUETA_ENVIADA',
  'NEGOCIANDO',
  'APROBADO',
];

// Funnel completo en orden — las etapas anteriores a la actual quedan tachadas
const STAGE_FUNNEL = [
  { key: 'NUEVO',              label: '📥 Nuevo contacto' },
  { key: 'SEGUIMIENTO',        label: '📞 Seguimiento' },
  { key: 'POSIBLE',            label: '🤔 Posible' },
  { key: 'MAQUETA_OFERTADA',   label: '📐 Maqueta ofertada' },
  { key: 'MAQUETA_PENDIENTE',  label: '⏳ Maqueta pendiente' },
  { key: 'MAQUETA_EN_PROCESO', label: '⚙️ Maqueta en proceso' },
  { key: 'MAQUETA_ENVIADA',    label: '📤 Maqueta enviada' },
  { key: 'NEGOCIANDO',         label: '💬 Negociando' },
  { key: 'APROBADO',           label: '✅ Aprobado' },
  { key: 'GANADO',             label: '🏆 Ganado' },
];

type SetState = Dispatch<SetStateAction<GameState>>;

export const useCRMSync = (setState: SetState) => {
  const [syncMsg, setSyncMsg] = useState('');
  const setStateRef = useRef(setState);
  setStateRef.current = setState;

  useEffect(() => {
    if (!syncMsg) return;
    const t = setTimeout(() => setSyncMsg(''), 4000);
    return () => clearTimeout(t);
  }, [syncMsg]);

  useEffect(() => {
    let unsubFirestore: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, user => {
      if (!user || unsubFirestore) return;

      const q = query(collection(db, 'crm'), where('stage', 'in', ACTIVE_STAGES));

      unsubFirestore = onSnapshot(q, snap => {
        // Build one block per client with empty tasks (we only need the client name/block itself)
        const crmBlocks: SimpleTaskBlock[] = snap.docs.map(d => {
          const data = d.data();
          return {
            id: `crm_client_${d.id}`,
            title: `👾 ${data.name}`,
            section: 'TODAY' as const,
            category: 'EMPRESA',
            iconKey: 'Briefcase',
            color: 'indigo',
            tasks: [],
            stages: [],
          };
        });

        setStateRef.current((prev: GameState) => {
          // 1. Create a copy of existing blocks
          let nextBlocks = [...prev.taskBlocks];

          // 2. Update existing blocks in place or mark them for removal if no longer active in CRM
          nextBlocks = nextBlocks.map(existingBlock => {
            if (existingBlock.id.startsWith('crm_client_') || existingBlock.id === 'crm_clients_block') {
              const newBlock = crmBlocks.find(b => b.id === existingBlock.id);
              if (newBlock) {
                // Keep manual tasks added locally, filter out old synced stage tasks
                const manualTasks = existingBlock.tasks.filter(t => t.source !== 'CRM');
                const mergedTasks = [...manualTasks, ...newBlock.tasks];

                return {
                  ...existingBlock,
                  ...newBlock,
                  tasks: mergedTasks,
                  section: existingBlock.section, // Explicitly keep section
                  hibernated: existingBlock.hibernated, // Explicitly keep hibernated
                  priorityType: existingBlock.priorityType, // Explicitly keep priorityType
                  priorityLevel: existingBlock.priorityLevel, // Explicitly keep priorityLevel
                  dueDate: existingBlock.dueDate, // Explicitly keep dueDate
                };
              } else {
                // Remove block if no longer active in CRM
                return null;
              }
            }
            return existingBlock;
          }).filter((b): b is SimpleTaskBlock => b !== null);

          // 3. Find brand new CRM blocks and append them at the end
          const existingIds = new Set(nextBlocks.map(b => b.id));
          const newCrmBlocks = crmBlocks.filter(b => !existingIds.has(b.id));

          return { ...prev, taskBlocks: [...nextBlocks, ...newCrmBlocks] };
        });

        if (!snap.metadata.fromCache) {
          setSyncMsg(`💼 ${snap.docs.length} cliente${snap.docs.length !== 1 ? 's' : ''} activo${snap.docs.length !== 1 ? 's' : ''} en CRM`);
        }
      }, err => {
        console.error('[CRMSync]', err.code, err.message);
        setSyncMsg(`Error: ${err.code}`);
      });
    });

    return () => {
      unsubAuth();
      unsubFirestore?.();
    };
  }, []);

  return { syncMsg };
};
