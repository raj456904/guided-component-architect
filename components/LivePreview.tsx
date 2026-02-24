import { useMemo } from 'react';
import type { GeneratedComponent } from '../lib/designSystemTypes';

interface LivePreviewProps {
  component: GeneratedComponent;
}

export function LivePreview({ component }: LivePreviewProps) {
  const previewHtml = useMemo(() => {
    // Convert Angular template to static HTML for preview
    let html = component.template;
    
    // Remove Angular directives for static preview
    html = html.replace(/\*ngFor="[^"]*"/g, '');
    html = html.replace(/\*ngIf="[^"]*"/g, '');
    html = html.replace(/\[ngClass\]="[^"]*"/g, '');
    html = html.replace(/\[ngStyle\]="[^"]*"/g, '');
    html = html.replace(/\(click\)="[^"]*"/g, '');
    html = html.replace(/\(ngSubmit\)="[^"]*"/g, '');
    html = html.replace(/\[\(ngModel\)\]="[^"]*"/g, '');
    html = html.replace(/\[disabled\]="[^"]*"/g, '');
    html = html.replace(/\[type\]="[^"]*"/g, 'type="text"');
    html = html.replace(/\[src\]="[^"]*"/g, '');
    html = html.replace(/\[alt\]="[^"]*"/g, 'alt="Preview"');
    html = html.replace(/\[href\]="[^"]*"/g, 'href="#"');
    html = html.replace(/\[attr\.aria-current\]="[^"]*"/g, '');
    html = html.replace(/\{\{[^}]*\}\}/g, (match) => {
      // Extract a sensible default
      if (match.includes('title')) return 'Component Title';
      if (match.includes('email')) return 'you@example.com';
      if (match.includes('name') || match.includes('userName')) return 'Sarah Johnson';
      if (match.includes('role') || match.includes('userRole')) return 'Senior Product Designer';
      if (match.includes('bio') || match.includes('userBio')) return 'Passionate about creating beautiful experiences.';
      if (match.includes('value')) return '$45,231';
      if (match.includes('label')) return 'Label';
      if (match.includes('change')) return '+12.5%';
      if (match.includes('icon')) return '📊';
      if (match.includes('price') || match.includes('amount')) return '29';
      if (match.includes('Loading') || match.includes('isLoading')) return 'Sign in';
      if (match.includes('showPassword')) return 'Show';
      if (match.includes('isFollowing')) return 'Follow';
      if (match.includes('isMobileMenuOpen')) return '☰';
      if (match.includes('errorMessage')) return '';
      return 'Content';
    });

    // Clean up empty interpolations
    html = html.replace(/\s*role="alert"/g, ' role="alert"');

    const styles = component.styles
      .replace(/:host/g, '.preview-host');

    return `<!DOCTYPE html>
<html>
<head>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .preview-host {
      display: block;
    }
    ${styles}
  </style>
</head>
<body>
  <div class="preview-host">
    ${html}
  </div>
</body>
</html>`;
  }, [component]);

  return (
    <div className="rounded-xl border border-neutral-200 overflow-hidden bg-white">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-neutral-50 border-b border-neutral-200">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <div className="w-3 h-3 rounded-full bg-amber-400" />
          <div className="w-3 h-3 rounded-full bg-emerald-400" />
        </div>
        <span className="text-xs text-neutral-400 ml-2 font-mono">
          preview — {component.selector}
        </span>
      </div>
      <iframe
        srcDoc={previewHtml}
        className="w-full border-0"
        style={{ height: '480px' }}
        title="Component Preview"
        sandbox="allow-same-origin"
      />
    </div>
  );
}
