import React from 'react';
import { BookOpen } from 'lucide-react';

// A simple markdown-like renderer
const SimpleMarkdown = ({ text }) => {
    return (
        <div className="prose prose-invert prose-sm text-slate-300">
            {text.split('\n\n').map((paragraph, i) => (
                <p key={i}>
                    {paragraph.split('**').map((part, j) => 
                        j % 2 === 1 ? <strong key={j} className="text-white">{part}</strong> : part
                    )}
                </p>
            ))}
        </div>
    )
}


const JarvisExplanation = ({ explanation }) => {
  if (!explanation) return null;

  return (
    <div className="bg-slate-900/50 border border-slate-700 rounded-lg mt-4">
      <div className="p-4 border-b border-slate-700 flex items-center gap-3">
        <BookOpen className="w-5 h-5 text-cyan-400" />
        <h4 className="font-bold text-white">JARVIS's Analysis</h4>
      </div>
      <div className="p-4">
        <SimpleMarkdown text={explanation} />
      </div>
    </div>
  );
};

export default JarvisExplanation;