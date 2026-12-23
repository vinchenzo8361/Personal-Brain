import {
  BrainCircuit,
  Compass,
  LayoutDashboard,
  Library,
  Plus,
  Route,
  Sparkles,
} from 'lucide-react';
import SaveStatus from './SaveStatus.jsx';

export const NAV_ITEMS = [
  { id: 'brain', label: 'Brain', icon: BrainCircuit },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'pathways', label: 'Pathways', icon: Route },
  { id: 'suggestions', label: 'Suggested Connections', icon: Sparkles },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

export default function TopNav({
  activeView,
  onChangeView,
  onOpenAddKnowledge,
  saveState,
  storagePersistence,
  onSaveNow,
}) {
  return (
    <header className="top-nav">
      <button
        type="button"
        className="brand-mark"
        onClick={() => onChangeView('brain')}
        aria-label="Go to Brain view"
      >
        <span className="brand-pulse" aria-hidden="true" />
        <span className="brand-name">Personal Knowledge Brain</span>
      </button>

      <nav className="nav-tabs" aria-label="Primary navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              className={`nav-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => onChangeView(id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={15} aria-hidden="true" />
              <span className="nav-tab-label">{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="nav-right-group">
        <button
          type="button"
          className="nav-add-btn"
          onClick={() => onOpenAddKnowledge('')}
        >
          <Plus size={14} aria-hidden="true" />
          <span className="nav-add-label">Add Knowledge</span>
        </button>

        <SaveStatus
          saveState={saveState}
          storagePersistence={storagePersistence}
          onSaveNow={onSaveNow}
        />
      </div>
    </header>
  );
}
