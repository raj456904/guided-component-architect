import type { PipelineStep } from '../lib/designSystemTypes';
import { CheckCircle2, XCircle, AlertTriangle, Loader2, Circle } from 'lucide-react';

interface PipelineViewProps {
  steps: PipelineStep[];
}

export function PipelineView({ steps }: PipelineViewProps) {
  const getIcon = (status: PipelineStep['status']) => {
    switch (status) {
      case 'success': return <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" />;
      case 'error': return <XCircle className="w-4.5 h-4.5 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4.5 h-4.5 text-amber-500" />;
      case 'running': return <Loader2 className="w-4.5 h-4.5 text-indigo-500 animate-spin" />;
      case 'pending': return <Circle className="w-4.5 h-4.5 text-neutral-300" />;
    }
  };

  const getStatusColor = (status: PipelineStep['status']) => {
    switch (status) {
      case 'success': return 'border-emerald-200 bg-emerald-50/50';
      case 'error': return 'border-red-200 bg-red-50/50';
      case 'warning': return 'border-amber-200 bg-amber-50/50';
      case 'running': return 'border-indigo-200 bg-indigo-50/50 shadow-sm shadow-indigo-100';
      case 'pending': return 'border-neutral-100 bg-neutral-50/50 opacity-60';
    }
  };

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">
        Agentic Pipeline
      </h3>
      <div className="space-y-1.5">
        {steps.map((step, idx) => (
          <div
            key={step.id}
            className={`flex items-start gap-3 px-3 py-2.5 rounded-lg border transition-all duration-300 ${getStatusColor(step.status)}`}
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <div className="mt-0.5 shrink-0">{getIcon(step.status)}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-800">{step.name}</span>
                {step.duration && (
                  <span className="text-[10px] text-neutral-400 font-mono">{step.duration}ms</span>
                )}
              </div>
              {step.message && (
                <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">{step.message}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
