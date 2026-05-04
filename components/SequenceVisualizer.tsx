
import React, { useEffect, useRef } from 'react';
import { SequenceItem } from '../types';

interface Props {
  sequence: SequenceItem[];
  isActive: boolean;
}

const SequenceVisualizer: React.FC<Props> = ({ sequence, isActive }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [sequence]);

  return (
    <div className={`flex-1 flex items-center gap-1 overflow-x-auto py-2 px-3 rounded-lg border transition-all ${
      isActive ? 'bg-blue-50/50 border-blue-200' : 'bg-slate-50 border-slate-100'
    } min-h-[50px] no-scrollbar`}>
      {sequence.length === 0 ? (
        <span className="text-slate-300 text-sm italic">Escribe 1-5 o Espacio...</span>
      ) : (
        sequence.map((item) => (
          <div 
            key={item.id}
            className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded font-bold text-sm border ${
              item.value === ' ' 
              ? 'bg-white border-dashed border-slate-300 text-slate-300' 
              : 'bg-white border-blue-200 text-blue-600 shadow-sm'
            }`}
          >
            {item.value === ' ' ? '␣' : item.value}
          </div>
        ))
      )}
      <div ref={scrollRef} />
    </div>
  );
};

export default SequenceVisualizer;
