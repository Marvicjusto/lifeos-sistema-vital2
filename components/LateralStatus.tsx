
import React from 'react';
import { Heart, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

interface LateralStatusProps {
  lives: number;
  shields: number;
}

export const LateralStatus: React.FC<LateralStatusProps> = ({ lives, shields }) => {
  return (
    <div className="fixed left-8 top-8 z-[1000]">
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center gap-6"
      >
        {/* HEALTH BAR (3 HEARTS) */}
        <div className="flex items-center gap-1.5">
           {[...Array(3)].map((_, i) => (
             <Heart 
               key={i} 
               className={`w-5 h-5 transition-all duration-500 ${i < lives ? 'text-red-500 fill-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]' : 'text-slate-200'}`} 
               strokeWidth={2.5}
             />
           ))}
        </div>

        {/* SHIELD INDICATOR */}
        <div className="flex items-center justify-center">
           <Shield 
              className={`w-5 h-5 transition-all duration-500 ${shields > 0 ? 'text-indigo-500 fill-indigo-500 drop-shadow-[0_0_8px_rgba(99,102,241,0.3)]' : 'text-slate-200'}`} 
              strokeWidth={2.5}
           />
        </div>
      </motion.div>
    </div>
  );
};

