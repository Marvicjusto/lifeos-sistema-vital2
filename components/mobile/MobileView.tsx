import React from 'react';
import { LifeGameHook } from '../../hooks/useLifeGame';
import { ViewType } from '../../types';
import { DopamineRoutineView } from '../tactics/DopamineRoutineView';

interface MobileViewProps {
  game: LifeGameHook;
  currentView: ViewType;
  onViewChange: (v: ViewType) => void;
}

export const MobileView: React.FC<MobileViewProps> = ({ game }) => {
  // Según las directrices del usuario, en el móvil *únicamente* se mostrará la Rutina Dopamínica.
  return (
    <div className="min-h-[100dvh] bg-[#fdfbf2] flex flex-col font-sans">
      <DopamineRoutineView game={game} />
    </div>
  );
};
