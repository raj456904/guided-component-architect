import type { ValidationResult } from '../lib/designSystemTypes';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

interface ValidationPanelProps {
  validation: ValidationResult;
}

export function ValidationPanel({ validation }: ValidationPanelProps) {
  const complianceColor = validation.tokenCompliance >= 80 
    ? 'text-emerald-600' 
    : validation.tokenCompliance >= 50 
    ? 'text-amber-600' 
    : 'text-red-600';

  const complianceBg = validation.tokenCompliance >= 80 
    ? 'bg-emerald-500' 
    : validation.tokenCompliance >= 50 
    ? 'bg-amber-500' 
    : 'bg-red-500';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
          Validation Results
        </h3>
        {validation.isValid ? (
          <div className="flex items-center gap-1.5 text-emerald-600">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-xs font-semibold">Passed</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-red-600">
            <ShieldAlert className="w-4 h-4" />
            <span className="text-xs font-semibold">Issues Found</span>
          </div>
        )}
      </div>

      {/* Token Compliance */}
      <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-neutral-600">Design Token Compliance</span>
          <span className={`text-sm font-bold ${complianceColor}`}>
            {validation.tokenCompliance}%
          </span>
        </div>
        <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
          <div 
            className={`h-full ${complianceBg} rounded-full transition-all duration-700 ease-out`}
            style={{ width: `${validation.tokenCompliance}%` }}
          />
        </div>
        {validation.tokensUsed.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {validation.tokensUsed.slice(0, 8).map((token, i) => (
              <span key={i} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-700 font-mono">
                <CheckCircle2 className="w-2.5 h-2.5" />
                {token.length > 20 ? token.slice(0, 20) + '…' : token}
              </span>
            ))}
            {validation.tokensUsed.length > 8 && (
              <span className="text-[10px] text-neutral-400 self-center">
                +{validation.tokensUsed.length - 8} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Errors */}
      {validation.errors.length > 0 && (
        <div className="space-y-1.5">
          <h4 className="text-xs font-medium text-red-600 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Errors ({validation.errors.length})
          </h4>
          {validation.errors.map((error, i) => (
            <div key={i} className="p-2.5 rounded-lg bg-red-50 border border-red-100">
              <p className="text-xs text-red-700 font-medium">{error.message}</p>
              {error.suggestion && (
                <p className="text-[10px] text-red-500 mt-1 flex items-start gap-1">
                  <Info className="w-3 h-3 mt-0.5 shrink-0" />
                  {error.suggestion}
                </p>
              )}
              {error.line && (
                <span className="text-[10px] text-red-400 font-mono">Line {error.line}</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Warnings */}
      {validation.warnings.length > 0 && (
        <div className="space-y-1.5">
          <h4 className="text-xs font-medium text-amber-600 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Warnings ({validation.warnings.length})
          </h4>
          {validation.warnings.map((warning, i) => (
            <div key={i} className="p-2.5 rounded-lg bg-amber-50 border border-amber-100">
              <p className="text-xs text-amber-700 font-medium">{warning.message}</p>
              {warning.suggestion && (
                <p className="text-[10px] text-amber-500 mt-1 flex items-start gap-1">
                  <Info className="w-3 h-3 mt-0.5 shrink-0" />
                  {warning.suggestion}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {validation.isValid && validation.warnings.length === 0 && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <p className="text-xs text-emerald-700">
            All validation checks passed. Component is design system compliant.
          </p>
        </div>
      )}
    </div>
  );
}
