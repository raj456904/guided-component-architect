import type { GeneratedComponent, ValidationError, ValidationResult, DesignSystem } from './designSystemTypes';
import designSystemJson from './designSystem.json';

const designSystem = designSystemJson as DesignSystem;

/**
 * Linter-Agent: Validates generated Angular components against the design system
 * and checks for syntactic correctness.
 */

// Check bracket balance
function checkBracketBalance(code: string): ValidationError[] {
  const errors: ValidationError[] = [];
  const brackets: Record<string, string> = { '{': '}', '(': ')', '[': ']', '<': '>' };
  const closingBrackets = new Set(Object.values(brackets));
  const stack: { char: string; line: number }[] = [];
  const lines = code.split('\n');

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx];
    // Skip strings and comments
    let inString = false;
    let stringChar = '';
    let inLineComment = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const prevChar = i > 0 ? line[i - 1] : '';

      if (inLineComment) continue;
      if (char === '/' && line[i + 1] === '/') { inLineComment = true; continue; }

      if ((char === '"' || char === "'" || char === '`') && prevChar !== '\\') {
        if (!inString) { inString = true; stringChar = char; }
        else if (char === stringChar) { inString = false; }
        continue;
      }
      if (inString) continue;

      if (brackets[char] && char !== '<') {
        stack.push({ char, line: lineIdx + 1 });
      } else if (closingBrackets.has(char) && char !== '>') {
        const last = stack.pop();
        if (!last) {
          errors.push({
            type: 'syntax',
            severity: 'error',
            message: `Unexpected closing bracket '${char}'`,
            line: lineIdx + 1,
            suggestion: `Remove or match the closing bracket '${char}'`
          });
        } else if (brackets[last.char] !== char) {
          errors.push({
            type: 'syntax',
            severity: 'error',
            message: `Mismatched brackets: '${last.char}' opened at line ${last.line} but '${char}' found`,
            line: lineIdx + 1,
            suggestion: `Expected '${brackets[last.char]}' to close '${last.char}'`
          });
        }
      }
    }
  }

  for (const unclosed of stack) {
    errors.push({
      type: 'syntax',
      severity: 'error',
      message: `Unclosed bracket '${unclosed.char}'`,
      line: unclosed.line,
      suggestion: `Add closing bracket '${brackets[unclosed.char]}' to match`
    });
  }

  return errors;
}

// Check Angular structure validity
function checkAngularStructure(component: GeneratedComponent): ValidationError[] {
  const errors: ValidationError[] = [];

  // Check TypeScript has @Component decorator
  if (!component.typescript.includes('@Component')) {
    errors.push({
      type: 'structure',
      severity: 'error',
      message: 'Missing @Component decorator',
      suggestion: 'Add @Component({...}) decorator before the class declaration'
    });
  }

  // Check for class export
  if (!component.typescript.includes('export class')) {
    errors.push({
      type: 'structure',
      severity: 'error',
      message: 'Missing exported class declaration',
      suggestion: 'Add export keyword before class declaration'
    });
  }

  // Check for Component import
  if (!component.typescript.includes("import") || !component.typescript.includes("Component")) {
    errors.push({
      type: 'structure',
      severity: 'error',
      message: "Missing import for Component from '@angular/core'",
      suggestion: "Add: import { Component } from '@angular/core';"
    });
  }

  // Check template has content
  if (component.template.trim().length === 0) {
    errors.push({
      type: 'structure',
      severity: 'error',
      message: 'Template is empty',
      suggestion: 'Add HTML content to the template'
    });
  }

  // Check for selector
  if (!component.typescript.includes('selector:') && !component.selector) {
    errors.push({
      type: 'structure',
      severity: 'warning',
      message: 'No component selector defined',
      suggestion: "Add a selector like: selector: 'app-component-name'"
    });
  }

  return errors;
}

// Check design token compliance
function checkDesignTokenCompliance(component: GeneratedComponent): {
  errors: ValidationError[];
  tokensUsed: string[];
  tokensMissing: string[];
  compliance: number;
} {
  const errors: ValidationError[] = [];
  const tokensUsed: string[] = [];
  const tokensMissing: string[] = [];
  const allCode = `${component.template} ${component.styles} ${component.typescript}`;

  // Check color usage
  const hexColorRegex = /#([0-9a-fA-F]{3,8})\b/g;
  const designColors = Object.values(designSystem.tokens.colors);
  const matches = allCode.matchAll(hexColorRegex);

  for (const match of matches) {
    const color = match[0].toLowerCase();
    const normalizedDesignColors = designColors.map(c => c.toLowerCase());
    if (!normalizedDesignColors.includes(color) && !['#fff', '#000', '#ffffff', '#000000'].includes(color)) {
      errors.push({
        type: 'design-token',
        severity: 'warning',
        message: `Color '${color}' is not in the design system`,
        suggestion: `Use a design system color instead. Available: ${designColors.slice(0, 5).join(', ')}...`
      });
      tokensMissing.push(color);
    } else {
      tokensUsed.push(color);
    }
  }

  // Check for design system font family usage
  const fontFamily = designSystem.tokens.typography['font-family'];
  if (component.styles.includes('font-family') && !component.styles.includes('Inter')) {
    errors.push({
      type: 'design-token',
      severity: 'warning',
      message: `Font family should use the design system font: ${fontFamily}`,
      suggestion: `Replace font-family with: ${fontFamily}`
    });
  } else if (component.styles.includes('Inter') || component.styles.includes('font-family') === false) {
    tokensUsed.push('font-family');
  }

  // Check border radius values
  const borderRadiusRegex = /border-radius:\s*(\d+(?:\.\d+)?(?:px|rem|em|%))/g;
  const designRadii = Object.values(designSystem.tokens.borders).filter(v => v.includes('px') || v.includes('rem'));
  const radiusMatches = component.styles.matchAll(borderRadiusRegex);
  for (const rm of radiusMatches) {
    const val = rm[1];
    if (designRadii.includes(val)) {
      tokensUsed.push(`border-radius: ${val}`);
    }
  }

  // Check Tailwind classes for design system alignment
  const tailwindColorClasses = allCode.match(/(?:bg|text|border|ring|shadow)-(?:indigo|pink|teal|green|yellow|red|blue|neutral|gray|slate|white|black)-\d{2,3}/g);
  if (tailwindColorClasses) {
    for (const cls of tailwindColorClasses) {
      if (cls.includes('indigo') || cls.includes('pink') || cls.includes('teal') || 
          cls.includes('green') || cls.includes('yellow') || cls.includes('red') || 
          cls.includes('blue') || cls.includes('neutral') || cls.includes('gray') || cls.includes('slate')) {
        tokensUsed.push(cls);
      }
    }
  }

  const uniqueTokensUsed = [...new Set(tokensUsed)];
  const totalPossibleTokens = Math.max(uniqueTokensUsed.length + tokensMissing.length, 1);
  const compliance = Math.round((uniqueTokensUsed.length / totalPossibleTokens) * 100);

  return { errors, tokensUsed: uniqueTokensUsed, tokensMissing, compliance };
}

// Check accessibility
function checkAccessibility(component: GeneratedComponent): ValidationError[] {
  const errors: ValidationError[] = [];
  const template = component.template;

  // Check for alt attributes on images
  const imgRegex = /<img\b[^>]*>/gi;
  const imgMatches = template.matchAll(imgRegex);
  for (const match of imgMatches) {
    if (!match[0].includes('alt=')) {
      errors.push({
        type: 'accessibility',
        severity: 'warning',
        message: 'Image tag missing alt attribute',
        suggestion: 'Add alt="descriptive text" to the img tag'
      });
    }
  }

  // Check for form labels
  const inputRegex = /<input\b[^>]*>/gi;
  const inputMatches = template.matchAll(inputRegex);
  for (const _match of inputMatches) {
    if (!template.includes('<label') && !template.includes('aria-label')) {
      errors.push({
        type: 'accessibility',
        severity: 'warning',
        message: 'Form inputs should have associated labels',
        suggestion: 'Add <label> elements or aria-label attributes to inputs'
      });
      break;
    }
  }

  // Check for button text
  const buttonRegex = /<button\b[^>]*><\/button>/gi;
  if (buttonRegex.test(template)) {
    errors.push({
      type: 'accessibility',
      severity: 'warning',
      message: 'Empty button elements found',
      suggestion: 'Add text content or aria-label to buttons'
    });
  }

  return errors;
}

/**
 * Main validation function - the Linter-Agent
 */
export function validateComponent(component: GeneratedComponent): ValidationResult {
  const allErrors: ValidationError[] = [];

  // 1. Check bracket balance in all code parts
  allErrors.push(...checkBracketBalance(component.typescript));
  allErrors.push(...checkBracketBalance(component.styles));

  // 2. Check Angular structure
  allErrors.push(...checkAngularStructure(component));

  // 3. Check design token compliance
  const tokenResult = checkDesignTokenCompliance(component);
  allErrors.push(...tokenResult.errors);

  // 4. Check accessibility
  allErrors.push(...checkAccessibility(component));

  const errors = allErrors.filter(e => e.severity === 'error');
  const warnings = allErrors.filter(e => e.severity === 'warning');

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    tokenCompliance: tokenResult.compliance,
    tokensUsed: tokenResult.tokensUsed,
    tokensMissing: tokenResult.tokensMissing
  };
}

/**
 * Generate error log string for self-correction prompting
 */
export function generateErrorLog(validation: ValidationResult): string {
  const lines: string[] = ['=== VALIDATION ERRORS ==='];

  for (const error of validation.errors) {
    lines.push(`[ERROR] ${error.type}: ${error.message}${error.line ? ` (line ${error.line})` : ''}`);
    if (error.suggestion) lines.push(`  → Suggestion: ${error.suggestion}`);
  }

  for (const warning of validation.warnings) {
    lines.push(`[WARN] ${warning.type}: ${warning.message}${warning.line ? ` (line ${warning.line})` : ''}`);
    if (warning.suggestion) lines.push(`  → Suggestion: ${warning.suggestion}`);
  }

  lines.push(`\nToken Compliance: ${validation.tokenCompliance}%`);
  if (validation.tokensMissing.length > 0) {
    lines.push(`Non-compliant tokens: ${validation.tokensMissing.join(', ')}`);
  }

  return lines.join('\n');
}

export { designSystem };
