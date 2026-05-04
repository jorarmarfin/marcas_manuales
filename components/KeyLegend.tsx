
import React from 'react';
import { KEY_MAPPING, DISPLAY_NAMES } from '../constants';

const KeyLegend: React.FC = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-8">
      {Object.entries(KEY_MAPPING).map(([key, value]) => (
        <div 
          key={key} 
          className="bg-white border-2 border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center shadow-sm hover:border-blue-400 transition-colors"
        >
          <kbd className="px-3 py-1.5 bg-slate-100 border border-slate-300 rounded text-sm font-bold text-slate-700 mb-2">
            {key === ' ' ? 'Space' : key}
          </kbd>
          <span className="text-2xl font-black text-blue-600">
            {value === ' ' ? '␣' : value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default KeyLegend;
