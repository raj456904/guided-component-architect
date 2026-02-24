import type { GeneratedComponent, PipelineStep, PipelineResult, ValidationResult } from './designSystemTypes';
import { generateComponent, selfCorrectComponent, modifyComponent } from './generator';
import { validateComponent, generateErrorLog } from './validator';

const MAX_RETRIES = 3;
const STEP_DELAY = 600;

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function createStep(id: string, name: string): PipelineStep {
  return { id, name, status: 'pending' };
}

export type StepCallback = (steps: PipelineStep[]) => void;

/**
 * Execute the full Agentic Generation Pipeline:
 * 1. Parse user prompt
 * 2. Generate component from design system
 * 3. Validate against linter-agent
 * 4. Self-correct if validation fails (up to MAX_RETRIES)
 * 5. Return final result
 */
export async function executePipeline(
  prompt: string,
  onStepUpdate: StepCallback,
  existingComponent?: GeneratedComponent
): Promise<PipelineResult> {
  const steps: PipelineStep[] = [
    createStep('parse', 'Analyzing Prompt'),
    createStep('context', 'Loading Design System Context'),
    createStep('generate', existingComponent ? 'Modifying Component' : 'Generating Component'),
    createStep('validate', 'Running Linter-Agent'),
    createStep('finalize', 'Finalizing Output'),
  ];

  const updateStep = (id: string, updates: Partial<PipelineStep>) => {
    const step = steps.find(s => s.id === id);
    if (step) Object.assign(step, updates);
    onStepUpdate([...steps]);
  };

  let component: GeneratedComponent;
  let validation: ValidationResult;
  let iterations = 0;

  // Step 1: Parse prompt
  updateStep('parse', { status: 'running' });
  await delay(STEP_DELAY);
  updateStep('parse', { 
    status: 'success', 
    message: `Identified component intent from: "${prompt.slice(0, 50)}${prompt.length > 50 ? '...' : ''}"`,
    duration: STEP_DELAY
  });

  // Step 2: Load design system context
  updateStep('context', { status: 'running' });
  await delay(STEP_DELAY / 2);
  updateStep('context', { 
    status: 'success', 
    message: 'Loaded Indigo Design System v1.0.0 (27 colors, 13 typography, 7 spacing tokens)',
    duration: STEP_DELAY / 2
  });

  // Step 3: Generate or modify component
  updateStep('generate', { status: 'running' });
  await delay(STEP_DELAY * 1.5);
  
  if (existingComponent) {
    component = modifyComponent(existingComponent, prompt);
  } else {
    component = generateComponent(prompt);
  }
  iterations++;

  updateStep('generate', { 
    status: 'success', 
    message: `Generated ${component.name} (${component.typescript.split('\n').length + component.template.split('\n').length + component.styles.split('\n').length} lines total)`,
    duration: STEP_DELAY * 1.5
  });

  // Step 4: Validate
  updateStep('validate', { status: 'running' });
  await delay(STEP_DELAY);
  
  validation = validateComponent(component);
  
  if (!validation.isValid || validation.warnings.length > 0) {
    const errorLog = generateErrorLog(validation);
    
    // Add self-correction steps
    for (let retry = 0; retry < MAX_RETRIES && (!validation.isValid || validation.tokensMissing.length > 0); retry++) {
      const correctionStep = createStep(`correct-${retry}`, `Self-Correction (Attempt ${retry + 1})`);
      steps.splice(steps.length - 1, 0, correctionStep);
      onStepUpdate([...steps]);

      updateStep(`correct-${retry}`, { status: 'running' });
      await delay(STEP_DELAY);

      component = selfCorrectComponent(component, errorLog);
      validation = validateComponent(component);
      iterations++;

      updateStep(`correct-${retry}`, {
        status: validation.isValid ? 'success' : 'warning',
        message: validation.isValid 
          ? `Fixed ${validation.errors.length === 0 ? 'all errors' : `${validation.errors.length} remaining issues`}. Token compliance: ${validation.tokenCompliance}%`
          : `Attempted fixes. ${validation.errors.length} errors remain.`,
        duration: STEP_DELAY
      });
    }

    updateStep('validate', {
      status: validation.isValid ? (validation.warnings.length > 0 ? 'warning' : 'success') : 'error',
      message: validation.isValid 
        ? `Passed with ${validation.warnings.length} warning(s). Token compliance: ${validation.tokenCompliance}%`
        : `${validation.errors.length} error(s) remaining after ${iterations} attempts`,
      duration: STEP_DELAY
    });
  } else {
    updateStep('validate', {
      status: 'success',
      message: `All checks passed. Token compliance: ${validation.tokenCompliance}%. ${validation.tokensUsed.length} design tokens used.`,
      duration: STEP_DELAY
    });
  }

  // Step 5: Finalize
  updateStep('finalize', { status: 'running' });
  await delay(STEP_DELAY / 2);
  updateStep('finalize', {
    status: 'success',
    message: `Component ready (${iterations} generation ${iterations === 1 ? 'iteration' : 'iterations'})`,
    duration: STEP_DELAY / 2
  });

  return {
    component,
    validation,
    steps,
    iterations,
    finalPrompt: prompt
  };
}
