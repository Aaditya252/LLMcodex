import { useState } from 'react';
import { useStore } from './store';
import { PipelineToolbar } from './toolbar';
import { PipelineUI } from './ui';
import { ConfigPanel } from './ConfigPanel';
import './styles.css';

const API_BASE = process.env.REACT_APP_API_URL || '';

function App() {
  const [mainTab, setMainTab] = useState('workflow');
  const [runStatus, setRunStatus] = useState(null); // { loading, error, results }
  const nodes = useStore((s) => s.nodes);
  const edges = useStore((s) => s.edges);

  const handleRun = async () => {
    setRunStatus({ loading: true, error: null, results: null });
    try {
      const res = await fetch(`${API_BASE}/api/workflow/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges }),
      });
      const data = await res.json();
      if (res.ok) setRunStatus({ loading: false, results: data.results });
      else setRunStatus({ loading: false, error: data.detail || data.message || 'Run failed' });
    } catch (err) {
      setRunStatus({ loading: false, error: err.message || 'Connection failed' });
    }
  };

  const mainTabs = [
    { id: 'workflow', label: 'Workflow' },
    { id: 'interface', label: 'Interface' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'manager', label: 'Manager' },
  ];

  return (
    <div className="app-container">
      {/* Top Header Bar */}
      <header className="app-header">
        <div className="header-left">
          <span className="breadcrumb">Projects / New Project 1 / New Workflow</span>
        </div>
        <div className="header-tabs">
          {mainTabs.map((tab) => (
            <button
              key={tab.id}
              className={`header-tab ${mainTab === tab.id ? 'active' : ''}`}
              onClick={() => setMainTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="header-actions">
          <button className="btn-icon" title="Undo">↶</button>
          <button className="btn-icon" title="Redo">↷</button>
          <button className="btn-text">Versions</button>
          <button className="btn-icon" title="Code">{'</>'}</button>
          <button className="btn-icon" title="Close">×</button>
          <button className="btn-text">Share</button>
          <button className="btn-run" onClick={handleRun} disabled={runStatus?.loading}>
            {runStatus?.loading ? 'Running...' : '▶ Run'}
          </button>
          <button className="btn-save">Save</button>
          {runStatus?.results && (
            <span className="run-success">✓ Run complete</span>
          )}
          {runStatus?.error && (
            <span className="run-error">{runStatus.error}</span>
          )}
          <span className="draft-saved">✓ Draft saved</span>
        </div>
      </header>

      {/* Main Content - Workflow Tab */}
      {mainTab === 'workflow' && (
        <div className="main-content">
          <PipelineToolbar />
          <div className="canvas-wrapper">
            <PipelineUI />
          </div>
          <ConfigPanel />
        </div>
      )}

      {/* Interface / Analytics / Manager Placeholder */}
      {mainTab !== 'workflow' && (
        <div className="main-content placeholder-view">
          <div className="placeholder-inner">
            <p className="placeholder-icon">🔧</p>
            <p>{mainTabs.find((t) => t.id === mainTab)?.label} section</p>
            <p className="placeholder-hint">Coming soon</p>
          </div>
        </div>
      )}

      {/* Bottom Bar */}
      <div className="bottom-bar">
        <div className="bottom-left">
          <button className="workflow-tab active">
            <span className="tab-icon">♪</span>
            New Workflow
          </button>
          <button className="tab-add">+</button>
        </div>
        <div className="bottom-right-controls">
          <span className="zoom-value">100%</span>
          <button className="ctrl-btn">+</button>
          <button className="ctrl-btn">−</button>
          <button className="ctrl-btn" title="Fit">⊡</button>
          <div className="minimap-area" />
          <div className="bottom-icons">
            <button className="icon-btn" title="Lock">🔒</button>
            <button className="icon-btn" title="Grid">⊞</button>
            <button className="icon-btn" title="Expand">⊡</button>
            <button className="icon-btn" title="Refresh">↻</button>
          </div>
          <button className="chat-bubble" title="Chat">💬</button>
        </div>
      </div>
    </div>
  );
}

export default App;
