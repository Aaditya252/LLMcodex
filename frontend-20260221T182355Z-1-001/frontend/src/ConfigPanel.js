// ConfigPanel.js - Right-side panel for configuring selected nodes

import { useState, useEffect } from 'react';
import { useStore } from './store';
const API_BASE = process.env.REACT_APP_API_URL || '';

export const ConfigPanel = () => {
  const selectedNode = useStore((s) => s.selectedNode);
  const nodes = useStore((s) => s.nodes);
  const updateNodeField = useStore((s) => s.updateNodeField);
  const setSelectedNode = useStore((s) => s.setSelectedNode);

  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [validateStatus, setValidateStatus] = useState(null); // 'idle' | 'loading' | 'success' | 'error'
  const [validateMessage, setValidateMessage] = useState('');
  const [runOutput, setRunOutput] = useState(null);
  const [runLoading, setRunLoading] = useState(false);

  const node = selectedNode
    ? nodes.find((n) => n.id === selectedNode.id)
    : null;
  const nodeData = node?.data || {};
  const nodeType = node?.type || node?.data?.nodeType || '';
  const isAgent = ['agent', 'openai', 'anthropic', 'cohere', 'aws', 'google', 'azure', 'perplexity', 'xai', 'custom'].includes(nodeType);

  useEffect(() => {
    if (node?.data) {
      setApiKey(node.data.apiKey || '');
      setBaseUrl(node.data.baseUrl || '');
      setValidateStatus(null);
      setValidateMessage('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node?.id]);

  const syncToNode = (field, value) => {
    if (node?.id) {
      updateNodeField(node.id, field, value);
    }
  };

  const handleValidate = async () => {
    if (!apiKey.trim()) {
      setValidateStatus('error');
      setValidateMessage('API Key is required');
      return;
    }
    setValidateStatus('loading');
    setValidateMessage('');
    try {
      const res = await fetch(`${API_BASE}/api/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: nodeData.provider || 'openai',
          api_key: apiKey,
          base_url: baseUrl || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setValidateStatus('success');
        setValidateMessage(data.message || 'API Key is valid');
        syncToNode('apiKey', apiKey);
        syncToNode('baseUrl', baseUrl);
      } else {
        setValidateStatus('error');
        setValidateMessage(data.message || data.detail || 'Validation failed');
      }
    } catch (err) {
      setValidateStatus('error');
      setValidateMessage(err.message || 'Connection failed. Is the backend running?');
    }
  };

  const handleRun = async () => {
    if (!node?.id || !isAgent) return;
    const instructions = nodeData.instructions || '';
    const inputs = nodeData.inputs || [{ value: '' }];
    const prompt = inputs.map((i) => i.value).filter(Boolean).join('\n') || instructions;

    if (!prompt.trim()) {
      setRunOutput({ error: 'Please add a prompt or instructions.' });
      return;
    }

    if (!apiKey.trim()) {
      setRunOutput({ error: 'Please add and validate your API Key.' });
      return;
    }

    setRunLoading(true);
    setRunOutput(null);
    try {
      const res = await fetch(`${API_BASE}/api/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          node_id: node.id,
          provider: nodeData.provider || 'openai',
          model: nodeData.model || 'gpt-3.5-turbo',
          api_key: apiKey,
          base_url: baseUrl || undefined,
          prompt,
          instructions: nodeData.instructions,
          inputs: nodeData.inputs,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRunOutput({ success: true, result: data.result, usage: data.usage });
      } else {
        setRunOutput({ error: data.message || data.detail || 'Run failed' });
      }
    } catch (err) {
      setRunOutput({ error: err.message || 'Connection failed. Is the backend running?' });
    } finally {
      setRunLoading(false);
    }
  };

  if (!selectedNode) {
    return (
      <aside className="config-panel config-panel-empty">
        <div className="config-panel-placeholder">
          <p>Select a node to configure</p>
          <span>Click any node on the canvas to edit its settings</span>
        </div>
      </aside>
    );
  }

  return (
    <aside className="config-panel">
      <div className="config-panel-header">
        <h3 className="config-panel-title">
          {nodeType === 'agent' ? 'Agent' : nodeType} – {node?.id}
        </h3>
        <button
          className="config-panel-close"
          onClick={() => setSelectedNode(null)}
          title="Close"
        >
          ×
        </button>
      </div>

      <div className="config-panel-body">
        {isAgent && (
          <>
            {/* API Key */}
            <div className="config-field">
              <label className="config-label">API Key</label>
              <input
                type="password"
                className="config-input"
                placeholder="sk-..."
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setValidateStatus(null);
                }}
              />
            </div>

            {/* Base URL (optional, for custom endpoints) */}
            <div className="config-field">
              <label className="config-label">Base URL (optional)</label>
              <input
                type="url"
                className="config-input"
                placeholder="https://api.openai.com/v1"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
              />
            </div>

            {/* Validate Button */}
            <div className="config-field">
              <button
                className="btn-validate"
                onClick={handleValidate}
                disabled={validateStatus === 'loading'}
              >
                {validateStatus === 'loading' ? 'Validating...' : 'Validate API Key'}
              </button>
              {validateStatus === 'success' && (
                <span className="validate-success">✓ {validateMessage}</span>
              )}
              {validateStatus === 'error' && (
                <span className="validate-error">{validateMessage}</span>
              )}
            </div>

            <hr className="config-divider" />

            {/* Prompt / Instructions */}
            <div className="config-field">
              <label className="config-label">Prompt / Instructions</label>
              <textarea
                className="config-textarea"
                placeholder="Enter your prompt here. The agent will use this to generate responses."
                value={nodeData.instructions || ''}
                onChange={(e) => syncToNode('instructions', e.target.value)}
                rows={8}
              />
            </div>

            {/* Run from panel */}
            <div className="config-field">
              <button
                className="btn-run-agent"
                onClick={handleRun}
                disabled={runLoading}
              >
                {runLoading ? 'Running...' : '▶ Run Agent'}
              </button>
            </div>

            {/* Run Output */}
            {runOutput && (
              <div className={`run-output ${runOutput.error ? 'run-output-error' : 'run-output-success'}`}>
                {runOutput.error ? (
                  <p>{runOutput.error}</p>
                ) : (
                  <div>
                    <p className="run-output-result">{runOutput.result}</p>
                    {runOutput.usage && (
                      <p className="run-output-usage">Tokens: {runOutput.usage}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {!isAgent && (
          <div className="config-panel-placeholder">
            <p>Configure {nodeType}</p>
            <span>Configuration options for this node type coming soon.</span>
          </div>
        )}
      </div>
    </aside>
  );
};
