export interface DesignTokens {
  colors: Record<string, string>;
  typography: Record<string, string>;
  spacing: Record<string, string>;
  borders: Record<string, string>;
  shadows: Record<string, string>;
  effects: Record<string, string>;
}

export interface DesignSystem {
  name: string;
  version: string;
  tokens: DesignTokens;
  components: Record<string, Record<string, string>>;
}

export interface GeneratedComponent {
  name: string;
  typescript: string;
  template: string;
  styles: string;
  selector: string;
}

export interface ValidationError {
  type: 'syntax' | 'design-token' | 'structure' | 'accessibility';
  severity: 'error' | 'warning';
  message: string;
  line?: number;
  suggestion?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  tokenCompliance: number;
  tokensUsed: string[];
  tokensMissing: string[];
}

export interface PipelineStep {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'success' | 'error' | 'warning';
  message?: string;
  duration?: number;
}

export interface PipelineResult {
  component: GeneratedComponent;
  validation: ValidationResult;
  steps: PipelineStep[];
  iterations: number;
  finalPrompt: string;
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'system';
  content: string;
  timestamp: Date;
  component?: GeneratedComponent;
  validation?: ValidationResult;
  pipelineSteps?: PipelineStep[];
}
