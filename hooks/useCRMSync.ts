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
        // Build one block per client with the full funnel as tasks
        const crmBlocks: SimpleTaskBlock[] = snap.docs.map(d => {
          const data = d.data();
          const currentStageIdx = STAGE_FUNNEL.findIndex(s => s.key === data.stage);

          const tasks: SimpleTaskItem[] = STAGE_FUNNEL.map((s, idx) => ({
            id: `crm_${d.id}_${s.key}`,
            text: s.label,
            isCompleted: idx <= currentStageIdx,
            source: 'CRM',
          }));

          return {
            id: `crm_client_${d.id}`,
            title: `👾 ${data.name}`,
            section: 'TODAY' as const,
            category: 'EMPRESA',
            iconKey: 'Briefcase',
            color: 'indigo',
            tasks,
            stages: [],
          };
        });

        setStateRef.current((prev: GameState) => {
          // Remove all CRM blocks (old single block + new per-client blocks), keep everything else
          const otherBlocks = prev.taskBlocks.filter(b =>
            !b.id.startsWith('crm_client_') && b.id !== 'crm_clients_block'
          );
          return { ...prev, taskBlocks: [...crmBlocks, ...otherBlocks] };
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
