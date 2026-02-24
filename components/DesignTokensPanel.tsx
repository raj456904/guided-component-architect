import { useState } from 'react';
import designSystemJson from '../lib/designSystem.json';
import type { DesignSystem } from '../lib/designSystemTypes';
import { ChevronDown, ChevronRight, Palette, Type, Maximize2, BoxSelect, Sparkles } from 'lucide-react';

const ds = designSystemJson as DesignSystem;

const sectionIcons: Record<string, React.ReactNode> = {
  colors: <Palette className="w-3.5 h-3.5" />,
  typography: <Type className="w-3.5 h-3.5" />,
  spacing: <Maximize2 className="w-3.5 h-3.5" />,
  borders: <BoxSelect className="w-3.5 h-3.5" />,
  effects: <Sparkles className="w-3.5 h-3.5" />,
};

export function DesignTokensPanel() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    colors: true,
    typography: false,
    spacing: false,
    borders: false,
    shadows: false,
    effects: false,
  });

  const toggle = (section: string) => {
    setExpanded(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const isColor = (value: string) => {
    return /^#[0-9a-fA-F]{3,8}$/.test(value) || value.startsWith('rgba');
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
          Design Tokens
        </h3>
        <span className="text-[10px] text-neutral-400 font-mono">v{ds.version}</span>
      </div>

      {Object.entries(ds.tokens).map(([section, tokens]) => (
        <div key={section} className="rounded-lg border border-neutral-100 overflow-hidden">
          <button
            onClick={() => toggle(section)}
            className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-neutral-50 transition-colors"
          >
            <span className="text-neutral-400">
              {sectionIcons[section] || <BoxSelect className="w-3.5 h-3.5" />}
            </span>
            <span className="text-xs font-medium text-neutral-700 capitalize flex-1">
              {section}
            </span>
            <span className="text-[10px] text-neutral-400">
              {Object.keys(tokens).length}
            </span>
            {expanded[section] 
              ? <ChevronDown className="w-3 h-3 text-neutral-400" /> 
              : <ChevronRight className="w-3 h-3 text-neutral-400" />
            }
          </button>
          
          {expanded[section] && (
            <div className="px-3 pb-2 space-y-1 border-t border-neutral-100 pt-2">
              {Object.entries(tokens).map(([key, value]) => {
                const val = String(value);
                return (
                  <div key={key} className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-[10px] text-neutral-500 font-mono truncate flex-1">
                      {key}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isColor(val) && (
                        <div 
                          className="w-3.5 h-3.5 rounded border border-neutral-200" 
                          style={{ backgroundColor: val }}
                        />
                      )}
                      <span className="text-[10px] text-neutral-600 font-mono max-w-[100px] truncate">
                        {val}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
