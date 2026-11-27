import React, { useState } from 'react';

const QUICK_PROMPTS = [
  {
    title: 'Sprint Retrospective',
    subtitle: 'What went well, what could be improved, action items',
    type: 'retro',
    icon: 'bi-kanban-fill',
    color: 'from-amber-500 to-orange-500',
  },
  {
    title: 'System Architecture',
    subtitle: 'Frontend Client, API Gateway, Auth, DB, Cache',
    type: 'arch',
    icon: 'bi-diagram-3-fill',
    color: 'from-indigo-500 to-purple-500',
  },
  {
    title: 'Product Brainstorming',
    subtitle: 'Target Users, Pain Points, 10x Innovations',
    type: 'brainstorm',
    icon: 'bi-lightbulb-fill',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    title: 'SWOT Analysis',
    subtitle: 'Strengths, Weaknesses, Opportunities, Threats',
    type: 'swot',
    icon: 'bi-grid-fill',
    color: 'from-rose-500 to-pink-500',
  },
];

const AIAssistantModal = ({ isOpen, onClose, onGenerate, currentViewportCenter }) => {
  const [promptText, setPromptText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handleSelectQuickPrompt = (item) => {
    setPromptText(item.title + ' - ' + item.subtitle);
  };

  const handleGenerate = () => {
    const text = promptText.trim();
    if (!text) return;

    setIsGenerating(true);

    setTimeout(() => {
      const centerX = currentViewportCenter?.x || 300;
      const centerY = currentViewportCenter?.y || 200;

      let generated = [];

      const lower = text.toLowerCase();
      if (lower.includes('retro') || lower.includes('sprint')) {
        // Sprint Retrospective Layout (3 Columns of Sticky Notes)
        const columns = [
          { title: 'What Went Well 🎉', bg: '#dcfce7', stroke: '#15803d', items: ['Multiplayer Socket sync at 60 FPS', 'Clean Figma/Linear styling', 'Team collaboration speed'] },
          { title: 'To Improve ⚠️', bg: '#fee2e2', stroke: '#b91c1c', items: ['Canvas touch gesture precision', 'Minimap bounds scaling', 'Session export compression'] },
          { title: 'Action Items 🚀', bg: '#dbeafe', stroke: '#1d4ed8', items: ['Add image drag and drop', 'Implement live chat drawer', 'Test multiplayer stress test'] },
        ];

        columns.forEach((col, colIdx) => {
          const colX = centerX - 360 + colIdx * 250;
          // Column Header Box
          generated.push({
            elementId: `ai_${Date.now()}_hdr_${colIdx}`,
            type: 'rectangle',
            x: colX,
            y: centerY - 140,
            width: 220,
            height: 44,
            strokeColor: col.stroke,
            fillColor: col.bg,
            strokeWidth: 2,
          });
          generated.push({
            elementId: `ai_${Date.now()}_txt_${colIdx}`,
            type: 'text',
            x: colX + 16,
            y: centerY - 128,
            text: col.title,
            fontSize: 14,
            strokeColor: '#0f172a',
          });

          // Notes in column
          col.items.forEach((itemText, itemIdx) => {
            generated.push({
              elementId: `ai_${Date.now()}_note_${colIdx}_${itemIdx}`,
              type: 'stickyNote',
              x: colX + 10,
              y: centerY - 70 + itemIdx * 150,
              width: 200,
              height: 130,
              fillColor: col.bg,
              strokeColor: '#334155',
              text: itemText,
              fontSize: 14,
            });
          });
        });
      } else if (lower.includes('arch') || lower.includes('system') || lower.includes('flow')) {
        // System Architecture Diagram Layout
        const nodes = [
          { name: 'React Client SPA', x: centerX - 360, y: centerY, bg: '#e0e7ff', border: '#4f46e5' },
          { name: 'API Gateway / NGINX', x: centerX - 120, y: centerY, bg: '#f1f5f9', border: '#475569' },
          { name: 'Express & Socket.IO', x: centerX + 120, y: centerY, bg: '#fef3c7', border: '#d97706' },
          { name: 'MongoDB Cluster', x: centerX + 360, y: centerY, bg: '#dcfce7', border: '#16a34a' },
        ];

        nodes.forEach((node, i) => {
          generated.push({
            elementId: `ai_${Date.now()}_node_${i}`,
            type: 'rectangle',
            x: node.x,
            y: node.y,
            width: 170,
            height: 70,
            strokeColor: node.border,
            fillColor: node.bg,
            strokeWidth: 2.5,
          });
          generated.push({
            elementId: `ai_${Date.now()}_txt_${i}`,
            type: 'text',
            x: node.x + 14,
            y: node.y + 24,
            text: node.name,
            fontSize: 13,
            strokeColor: '#0f172a',
          });

          // Connector Arrow between nodes
          if (i < nodes.length - 1) {
            generated.push({
              elementId: `ai_${Date.now()}_arrow_${i}`,
              type: 'arrow',
              x: node.x + 170,
              y: node.y + 35,
              width: 70,
              height: 0,
              strokeColor: '#6366f1',
              strokeWidth: 3,
            });
          }
        });
      } else {
        // General Brainstorming / SWOT Sticky Notes Grid
        const colors = ['#fef08a', '#bbf7d0', '#bae6fd', '#fbcfe8', '#fed7aa', '#ddd6fe'];
        const topics = [
          `💡 Key Goal: ${text.slice(0, 32)}`,
          '🎯 User Personas & Target Audience',
          '🔥 Core Value Proposition & Speed',
          '🚀 10x Innovation & Differentiators',
          '📊 Metrics: User Engagement & Retention',
          '⚡ Immediate Sprint Next Steps',
        ];

        topics.forEach((topic, i) => {
          const row = Math.floor(i / 3);
          const col = i % 3;
          generated.push({
            elementId: `ai_${Date.now()}_idea_${i}`,
            type: 'stickyNote',
            x: centerX - 300 + col * 220,
            y: centerY - 100 + row * 170,
            width: 200,
            height: 140,
            fillColor: colors[i % colors.length],
            strokeColor: '#1e293b',
            text: topic,
            fontSize: 14,
          });
        });
      }

      onGenerate(generated);
      setIsGenerating(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200/90 bg-white/95 p-5 sm:p-7 shadow-2xl shadow-brand-900/15 backdrop-blur-2xl ring-1 ring-white/90 max-h-[92vh] overflow-y-auto no-scrollbar">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-purple-600 text-white flex items-center justify-center text-lg shadow-md shadow-brand-500/25">
              <i className="bi bi-stars"></i>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-black text-slate-900 tracking-tight">AI Canvas Assistant</h3>
                <span className="px-1.5 py-0.2 rounded-md bg-brand-50 border border-brand-200 text-[10px] font-black text-brand-700">PRO</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Generate instant mindmaps, system architectures & sticky notes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </button>
        </div>

        {/* Quick Prompt Cards */}
        <div className="mt-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Suggested Workflows
          </span>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.title}
                onClick={() => handleSelectQuickPrompt(item)}
                className="p-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 hover:bg-brand-50/60 hover:border-brand-300 transition text-left flex items-start gap-2 group"
              >
                <div className={`h-7 w-7 rounded-lg bg-gradient-to-tr ${item.color} text-white flex items-center justify-center text-xs shadow-2xs flex-shrink-0 group-hover:scale-105 transition-transform`}>
                  <i className={`bi ${item.icon}`}></i>
                </div>
                <div className="overflow-hidden">
                  <div className="text-[11px] font-bold text-slate-800 truncate">{item.title}</div>
                  <div className="text-[9px] text-slate-400 truncate">{item.subtitle}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Prompt Input */}
        <div className="mt-4">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
            Describe what to create on canvas
          </label>
          <div className="relative overflow-hidden rounded-xl">
            <textarea
              rows="3"
              disabled={isGenerating}
              placeholder="e.g. Sprint retrospective with 3 columns, or microservices architecture diagram..."
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition resize-none"
            ></textarea>
            {isGenerating && (
              <div className="absolute inset-0 bg-brand-500/10 pointer-events-none overflow-hidden flex items-center">
                <div className="h-full w-32 bg-gradient-to-r from-transparent via-brand-500/40 to-transparent animate-scanline" />
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-5 flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={!promptText.trim() || isGenerating}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-brand-500/25 hover:shadow-lg disabled:opacity-50 transition active:scale-95"
          >
            {isGenerating ? (
              <>
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                <span>Generating Nodes...</span>
              </>
            ) : (
              <>
                <i className="bi bi-magic text-xs"></i>
                <span>Generate On Canvas</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistantModal;
