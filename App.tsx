
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { KEY_MAPPING } from './constants';
import { Row, SequenceItem } from './types';
import KeyLegend from './components/KeyLegend';
import SequenceVisualizer from './components/SequenceVisualizer';

const App: React.FC = () => {
  const [rows, setRows] = useState<Row[]>([
    { id: crypto.randomUUID(), code: '', sequence: [] }
  ]);
  
  // Referencia para el último input de código para enfocarlo automáticamente
  const lastInputRef = useRef<HTMLInputElement>(null);

  const addNewRow = useCallback(() => {
    setRows(prev => [...prev, { id: crypto.randomUUID(), code: '', sequence: [] }]);
  }, []);

  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    // Si el usuario está escribiendo en un input, no capturamos los mapeos
    // a menos que sea Enter para crear nueva fila
    if (event.target instanceof HTMLInputElement) {
      if (event.key === 'Enter') {
        event.preventDefault();
        addNewRow();
      }
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      addNewRow();
      return;
    }

    // Soporte para borrar de derecha a izquierda (Backspace)
    if (event.key === 'Backspace') {
      event.preventDefault();
      setRows(prev => {
        const newRows = [...prev];
        const lastRowIndex = newRows.length - 1;
        if (newRows[lastRowIndex].sequence.length > 0) {
          const updatedSequence = [...newRows[lastRowIndex].sequence];
          updatedSequence.pop(); // Borra el último elemento
          newRows[lastRowIndex] = {
            ...newRows[lastRowIndex],
            sequence: updatedSequence
          };
        }
        return newRows;
      });
      return;
    }

    if (event.key === ' ') {
      event.preventDefault();
    }

    const mappedValue = KEY_MAPPING[event.key];
    if (mappedValue !== undefined) {
      setRows(prev => {
        const newRows = [...prev];
        const lastRowIndex = newRows.length - 1;
        newRows[lastRowIndex] = {
          ...newRows[lastRowIndex],
          sequence: [
            ...newRows[lastRowIndex].sequence,
            { id: crypto.randomUUID(), value: mappedValue }
          ]
        };
        return newRows;
      });
    }
  }, [addNewRow]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  // Enfocar el nuevo input cuando se crea una fila
  useEffect(() => {
    if (lastInputRef.current) {
      lastInputRef.current.focus();
    }
  }, [rows.length]);

  const updateCode = (id: string, newCode: string) => {
    setRows(prev => prev.map(row => row.id === id ? { ...row, code: newCode } : row));
  };

  const clearAll = () => {
    if (confirm('¿Estás seguro de que deseas borrar todas las filas?')) {
      setRows([{ id: crypto.randomUUID(), code: '', sequence: [] }]);
    }
  };

  const exportToCSV = () => {
    if (rows.length === 0 || (rows.length === 1 && rows[0].sequence.length === 0 && !rows[0].code)) return;

    // Formato: CODIGO,SECUENCIA (sin comas entre letras mapeadas)
    const csvContent = rows
      .map(row => {
        const seqString = row.sequence.map(item => item.value).join('');
        return `${row.code},${seqString}`;
      })
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `mapeo_teclado_${new Date().toISOString().slice(0, 10)}.csv`);
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">
          Key2CSV Multi-Row
        </h1>
        <p className="text-slate-500 text-lg">
          Digita el código, luego usa <span className="font-bold text-blue-600">1-5 / Espacio</span>. 
          <span className="font-bold text-red-500"> Borrar</span> para corregir. 
          Presiona <span className="font-bold text-slate-800">Enter</span> para nueva fila.
        </p>
      </header>

      <main className="space-y-8">
        <KeyLegend />

        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex text-xs font-bold text-slate-400 uppercase tracking-widest">
            <div className="w-40">Código</div>
            <div className="w-20 text-center">Cont.</div>
            <div className="flex-1 ml-4">Secuencia Mapeada</div>
          </div>

          <div className="max-h-[500px] overflow-y-auto p-4 space-y-3">
            {rows.map((row, index) => {
              const isLast = index === rows.length - 1;
              return (
                <div 
                  key={row.id} 
                  className={`flex items-center gap-4 p-2 rounded-xl transition-all ${
                    isLast ? 'bg-blue-50/30 ring-1 ring-blue-100' : 'bg-transparent'
                  }`}
                >
                  <input
                    ref={isLast ? lastInputRef : null}
                    type="text"
                    value={row.code}
                    onChange={(e) => updateCode(row.id, e.target.value)}
                    placeholder="Código..."
                    className="w-40 px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono text-sm"
                  />
                  
                  {/* Contador de caracteres */}
                  <div className="w-20 flex justify-center">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      row.sequence.length > 0 ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'
                    }`}>
                      {row.sequence.length}
                    </span>
                  </div>

                  <SequenceVisualizer sequence={row.sequence} isActive={isLast} />
                  
                  {rows.length > 1 && (
                    <button 
                      onClick={() => setRows(prev => prev.filter(r => r.id !== row.id))}
                      className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                      title="Eliminar fila"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <span className="text-sm text-slate-400 font-medium">
              Filas totales: {rows.length}
            </span>
            <button 
              onClick={addNewRow}
              className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Nueva Fila (Enter)
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={exportToCSV}
            className="w-full sm:w-auto px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Exportar CSV Multinivel
          </button>

          <button
            onClick={clearAll}
            className="w-full sm:w-auto px-10 py-4 bg-white border-2 border-slate-200 hover:border-red-200 hover:text-red-600 text-slate-600 font-bold rounded-xl transition-all"
          >
            Reiniciar Todo
          </button>
        </div>

        {rows.some(r => r.sequence.length > 0) && (
          <div className="mt-8 p-6 bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Vista Previa Estructura CSV
            </h3>
            <div className="space-y-1 font-mono text-sm">
              {rows.map((row, i) => (
                <div key={i} className="text-slate-300 break-all border-l-2 border-slate-700 pl-4">
                  <span className="text-blue-400">{row.code || 'SINCÓDIGO'}</span>
                  <span className="text-slate-500">,</span>
                  <span className="text-white">|{row.sequence.map(item => item.value).join('')}|</span>
                  <span className="ml-2 text-xs text-slate-500">({row.sequence.length} chars)</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-16 text-center text-slate-400 text-sm">
        <p>Formato de salida: Código (texto) + Coma + Secuencia (A-E/Espacios).</p>
      </footer>
    </div>
  );
};

export default App;
