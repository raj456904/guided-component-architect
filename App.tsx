import { useState, useRef, useCallback } from 'react';
import type { ConversationMessage, GeneratedComponent, PipelineStep } from './lib/designSystemTypes';
import { executePipeline } from './lib/pipeline';
import { CodeEditor } from './components/CodeEditor';
import { PipelineView } from './components/PipelineView';
import { ValidationPanel } from './components/ValidationPanel';
import { LivePreview } from './components/LivePreview';
import { DesignTokensPanel } from './components/DesignTokensPanel';
import { 
  Send, Layers, Code2, Eye, ShieldCheck, BookOpen, 
  Download, Trash2, Sparkles, Zap, ArrowRight
} from 'lucide-react';
import { cn } from './utils/cn';

type TabId = 'preview' | 'typescript' | 'template' | 'styles' | 'validation';

const EXAMPLE_PROMPTS = [
  "A login card with a glassmorphism effect",
  "A dashboard with analytics stats",
  "A user profile card with avatar",
  "A navigation bar with dropdown",
  "A pricing table with three tiers",
  "A dark themed contact form with input fields and a submit button",
];

export function App() {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('preview');
  const [currentComponent, setCurrentComponent] = useState<GeneratedComponent | null>(null);
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([]);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, []);

  const handleGenerate = async (prompt: string) => {
    if (!prompt.trim() || isGenerating) return;

    const userMsg: ConversationMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsGenerating(true);
    setPipelineSteps([]);
    scrollToBottom();

    try {
      const result = await executePipeline(
        prompt,
        (steps) => setPipelineSteps([...steps]),
        currentComponent && messages.length > 1 ? currentComponent : undefined
      );

      setCurrentComponent(result.component);
      setActiveTab('preview');

      const systemMsg: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: `Generated **${result.component.name}** component (${result.iterations} iteration${result.iterations > 1 ? 's' : ''}). Token compliance: ${result.validation.tokenCompliance}%.`,
        timestamp: new Date(),
        component: result.component,
        validation: result.validation,
        pipelineSteps: result.steps,
      };
      setMessages(prev => [...prev, systemMsg]);
    } catch {
      const errorMsg: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: 'An error occurred during generation. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsGenerating(false);
      scrollToBottom();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate(inputValue);
    }
  };

  const handleExport = () => {
    if (!currentComponent) return;
    const files = [
      { name: `${currentComponent.name}.component.ts`, content: currentComponent.typescript },
      { name: `${currentComponent.name}.component.html`, content: currentComponent.template },
      { name: `${currentComponent.name}.component.scss`, content: currentComponent.styles },
    ];

    files.forEach(file => {
      const blob = new Blob([file.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  const handleReset = () => {
    setMessages([]);
    setCurrentComponent(null);
    setPipelineSteps([]);
    setActiveTab('preview');
  };

  const lastSystemMsg = [...messages].reverse().find(m => m.role === 'system' && m.validation);

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'preview', label: 'Preview', icon: <Eye className="w-3.5 h-3.5" /> },
    { id: 'typescript', label: 'TypeScript', icon: <Code2 className="w-3.5 h-3.5" /> },
    { id: 'template', label: 'Template', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'styles', label: 'Styles', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'validation', label: 'Validation', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex h-screen bg-neutral-50 overflow-hidden">
      {/* Left Sidebar */}
      {showSidebar && (
        <aside className="w-72 bg-white border-r border-neutral-200 flex flex-col shrink-0">
          <div className="p-4 border-b border-neutral-200">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-neutral-900">Component Architect</h1>
                <p className="text-[10px] text-neutral-400">Guided Angular Generator</p>
              </div>
            </div>
          </div>

          {/* Pipeline Steps */}
          <div className="flex-1 overflow-y-auto p-4">
            {pipelineSteps.length > 0 ? (
              <PipelineView steps={pipelineSteps} />
            ) : (
              <div className="space-y-4">
                <DesignTokensPanel />
              </div>
            )}
          </div>

          {/* Sidebar Footer */}
          <div className="p-3 border-t border-neutral-200 space-y-1.5">
            {currentComponent && (
              <>
                <button
                  onClick={handleExport}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50 rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Component Files
                </button>
                <button
                  onClick={handleReset}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Reset Conversation
                </button>
              </>
            )}
          </div>
        </aside>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-13 border-b border-neutral-200 bg-white flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-1.5 rounded-lg hover:bg-neutral-100 transition-colors text-neutral-500"
              aria-label="Toggle sidebar"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-neutral-700">
              {currentComponent ? `${currentComponent.name}.component` : 'No component generated'}
            </span>
            {currentComponent && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-600 font-semibold">
                {currentComponent.selector}
              </span>
            )}
          </div>
          
          {currentComponent && (
            <div className="flex items-center bg-neutral-100 rounded-lg p-0.5">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                    activeTab === tab.id
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-neutral-500 hover:text-neutral-700"
                  )}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          )}
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {currentComponent ? (
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'preview' && <LivePreview component={currentComponent} />}
              {activeTab === 'typescript' && (
                <CodeEditor 
                  code={currentComponent.typescript} 
                  language="typescript" 
                  fileName={`${currentComponent.name}.component.ts`} 
                />
              )}
              {activeTab === 'template' && (
                <CodeEditor 
                  code={currentComponent.template} 
                  language="html" 
                  fileName={`${currentComponent.name}.component.html`} 
                />
              )}
              {activeTab === 'styles' && (
                <CodeEditor 
                  code={currentComponent.styles} 
                  language="scss" 
                  fileName={`${currentComponent.name}.component.scss`} 
                />
              )}
              {activeTab === 'validation' && lastSystemMsg?.validation && (
                <div className="max-w-2xl">
                  <ValidationPanel validation={lastSystemMsg.validation} />
                </div>
              )}
            </div>
          ) : (
            /* Empty State */
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="max-w-xl w-full text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl shadow-indigo-200 mb-6">
                  <Layers className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                  Guided Component Architect
                </h2>
                <p className="text-neutral-500 mb-8 max-w-md mx-auto text-sm leading-relaxed">
                  Describe any UI component in natural language and get a production-ready Angular component 
                  that strictly follows the Indigo Design System.
                </p>

                <div className="grid grid-cols-2 gap-2 max-w-lg mx-auto">
                  {EXAMPLE_PROMPTS.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setInputValue(prompt);
                        inputRef.current?.focus();
                      }}
                      className="group flex items-center gap-2 px-3 py-2.5 rounded-xl border border-neutral-200 text-left hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-xs"
                    >
                      <ArrowRight className="w-3 h-3 text-neutral-300 group-hover:text-indigo-500 shrink-0 transition-colors" />
                      <span className="text-neutral-600 group-hover:text-neutral-800 transition-colors line-clamp-2">
                        {prompt}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-8 flex items-center justify-center gap-6 text-[10px] text-neutral-400">
                  <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Design System Validated</span>
                  <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Self-Correcting Pipeline</span>
                  <span className="flex items-center gap-1"><Code2 className="w-3 h-3" /> Multi-turn Editing</span>
                </div>
              </div>
            </div>
          )}

          {/* Chat Messages */}
          {messages.length > 0 && (
            <div className="border-t border-neutral-200 bg-white max-h-48 overflow-y-auto">
              <div className="px-4 py-2 space-y-1.5">
                {messages.map(msg => (
                  <div key={msg.id} className={cn(
                    "flex gap-2 text-xs",
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  )}>
                    <div className={cn(
                      "max-w-md px-3 py-2 rounded-xl",
                      msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : 'bg-neutral-100 text-neutral-700 rounded-bl-sm'
                    )}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-neutral-200 bg-white p-4 shrink-0">
            <div className="max-w-3xl mx-auto">
              <div className="flex gap-3 items-end">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      currentComponent 
                        ? "Describe a modification (e.g., 'Make the buttons rounded')" 
                        : "Describe a component (e.g., 'A login card with glassmorphism effect')"
                    }
                    rows={1}
                    className="w-full px-4 py-3 pr-12 rounded-xl border border-neutral-200 text-sm resize-none focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 placeholder:text-neutral-400 transition-all"
                    disabled={isGenerating}
                  />
                  {currentComponent && (
                    <span className="absolute right-12 top-1/2 -translate-y-1/2 text-[10px] text-neutral-300">
                      multi-turn
                    </span>
                  )}
                </div>
                <button
                  onClick={() => handleGenerate(inputValue)}
                  disabled={!inputValue.trim() || isGenerating}
                  className={cn(
                    "shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all",
                    inputValue.trim() && !isGenerating
                      ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200"
                      : "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                  )}
                  aria-label="Generate component"
                >
                  {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-[10px] text-neutral-400 mt-2 text-center">
                Components are validated against the Indigo Design System with automated self-correction
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
