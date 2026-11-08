// Descarga fiable de ficheros generados en el navegador (Chrome, Edge, Firefox, Safari).
// El enlace se añade al documento y la URL se libera después, para que el navegador tenga tiempo de empezar la descarga.
export const downloadFile = (name, content, type = 'text/csv;charset=utf-8') => {
  const isText = typeof content === 'string';
  const blob = content instanceof Blob ? content : new Blob([isText && type.startsWith('text/csv') ? '﻿' + content : content], { type });
  if (window.navigator && window.navigator.msSaveOrOpenBlob) { window.navigator.msSaveOrOpenBlob(blob, name); return true; }
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 4000);
    return true;
  } catch {
    // Último recurso: abrir el contenido en una pestaña nueva para guardarlo con Ctrl+S
    const w = window.open('', '_blank');
    if (w) { w.document.write(`<pre>${String(content).replace(/</g, '&lt;')}</pre>`); return true; }
    return false;
  }
};

import { isEN } from '@/i18n/tt';
// Excel en EE. UU.: coma y punto decimal · Excel en España: punto y coma y coma decimal
const SEP = isEN ? ',' : ';';
const cell = (v) => {
  if (v == null) return '';
  const s = typeof v === 'number' && !isEN ? String(v).replace('.', ',') : String(v);
  return s.includes(SEP) || /["\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCSV = (cols, rows) => [cols.map(c => c[1]).join(SEP), ...rows.map(r => cols.map(c => cell(typeof c[0] === 'function' ? c[0](r) : r[c[0]])).join(SEP))].join('\n');
