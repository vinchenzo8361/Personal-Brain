import { ArrowLeft } from 'lucide-react';

const VIEW_DESCRIPTIONS = {
  library: {
    title: 'Library',
    phase: 'Parts C & D',
    description:
      'Browse and manage all topics, knowledge entries, sources, and in-app documents (both live combined and standalone modes).',
  },
  explore: {
    title: 'Explore / Discover Next',
    phase: 'Part F',
    description:
      'Optional curiosity suggestions, related topics, open questions, and unexpected interdisciplinary links.',
  },
  pathways: {
    title: 'Pathways',
    phase: 'Part F',
    description:
      'Ordered learning journeys and research trails connecting existing nodes without duplicating content.',
  },
  suggestions: {
    title: 'Suggested Connections',
    phase: 'Parts E & G',
    description:
      'Shared review workspace for both local connection suggestions and imported Antigravity / ChatGPT review findings.',
  },
  dashboard: {
    title: 'Dashboard',
    phase: 'Part F',
    description:
      'Focused overview of recently added knowledge, growing clusters, unconnected nodes, and discoveries worth revisiting.',
  },
};

export default function WorkspacePlaceholder({ viewId, onBackToBrain }) {
  const info = VIEW_DESCRIPTIONS[viewId] || VIEW_DESCRIPTIONS.library;

  return (
    <section className="workspace-panel" aria-labelledby="workspace-panel-title">
      <div className="workspace-panel-inner">
        <span className="workspace-phase-badge">Planned for {info.phase}</span>
        <h2 id="workspace-panel-title" className="workspace-panel-title">
          {info.title}
        </h2>
        <p className="workspace-panel-text">{info.description}</p>
        <p className="workspace-panel-hint">
          Your Personal Brain stays live beside this panel so you never lose
          sight of the network while navigating the workspace.
        </p>
        <button
          type="button"
          className="primary-btn"
          onClick={onBackToBrain}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Expand Full Brain View
        </button>
      </div>
    </section>
  );
}
