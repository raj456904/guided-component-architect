import { useEffect, useRef } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-scss';
import 'prismjs/components/prism-markup';

interface CodeEditorProps {
  code: string;
  language: 'typescript' | 'html' | 'scss';
  fileName: string;
}

export function CodeEditor({ code, language, fileName }: CodeEditorProps) {
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [code, language]);

  const langMap: Record<string, string> = {
    typescript: 'typescript',
    html: 'markup',
    scss: 'scss'
  };

  const iconMap: Record<string, string> = {
    typescript: '📘',
    html: '📄',
    scss: '🎨'
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
  };

  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-900 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-800/80 border-b border-neutral-700">
        <div className="flex items-center gap-2">
          <span className="text-sm">{iconMap[language]}</span>
          <span className="text-xs font-medium text-neutral-300">{fileName}</span>
        </div>
        <button
          onClick={handleCopy}
          className="text-xs text-neutral-400 hover:text-white transition-colors px-2.5 py-1 rounded-md hover:bg-neutral-700"
        >
          Copy
        </button>
      </div>
      <div className="overflow-auto max-h-[500px] p-4">
        <pre className="!m-0 !p-0 !bg-transparent text-sm leading-relaxed">
          <code ref={codeRef} className={`language-${langMap[language]}`}>
            {code}
          </code>
        </pre>
      </div>
    </div>
  );
}
