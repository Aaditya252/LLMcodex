// agentNode.js - VectorShift Agent Node (pixel-accurate match)

import { Handle, Position } from 'reactflow';
import { useState, useEffect } from 'react';
import { useStore } from '../store';

const PROVIDERS = {
  openai: { name: 'OpenAI', models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'gpt-3.1', 'gpt-3.5'] },
  anthropic: { name: 'Anthropic', models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'] },
  cohere: { name: 'Cohere', models: ['command', 'command-light', 'command-nightly'] },
  aws: { name: 'AWS', models: ['bedrock-claude', 'bedrock-titan'] },
  google: { name: 'Google', models: ['gemini-pro', 'palm-2'] },
  azure: { name: 'Azure', models: ['gpt-4', 'gpt-3.5-turbo'] },
  perplexity: { name: 'Perplexity', models: ['pplx-7b-chat', 'pplx-70b-chat'] },
  xai: { name: 'xAI', models: ['grok-1', 'grok-2'] },
};

const DEFAULT_INSTRUCTIONS = `You are an intelligent assistant designed to provide helpful, accurate, and relevant information.

Your responsibilities:
- Answer questions clearly and concisely
- Assist with tasks within your capabilities
- Acknowledge when you don't know something
- Maintain a professional and friendly tone
- Follow user instructions carefully`;

export const AgentNode = ({ id, data, isConnectable }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [provider, setProvider] = useState(data?.provider || 'openai');
  const [model, setModel] = useState(data?.model || 'gpt-3.5-turbo');
  const [instructions, setInstructions] = useState(data?.instructions ?? DEFAULT_INSTRUCTIONS);
  const [inputs, setInputs] = useState(
    data?.inputs ?? [{ name: 'input_0', type: 'Text', value: '' }]
  );

  useEffect(() => {
    updateNodeField(id, 'provider', provider);
  }, [provider, id, updateNodeField]);
  useEffect(() => {
    updateNodeField(id, 'model', model);
  }, [model, id, updateNodeField]);
  useEffect(() => {
    updateNodeField(id, 'instructions', instructions);
  }, [instructions, id, updateNodeField]);
  useEffect(() => {
    updateNodeField(id, 'inputs', inputs);
  }, [inputs, id, updateNodeField]);

  const handleAddInput = () => {
    const idx = inputs.length;
    setInputs([...inputs, { name: `input_${idx}`, type: 'Text', value: '' }]);
  };

  const handleInputChange = (idx, field, val) => {
    setInputs(
      inputs.map((inp, i) =>
        i === idx ? { ...inp, [field]: val } : inp
      )
    );
  };

  const hasEmptyInput = inputs.some((i) => !(i.value || '').trim());
  const firstEmptyInput = inputs.find((i) => !(i.value || '').trim());
  const errorFieldName = firstEmptyInput ? firstEmptyInput.name : 'input_0';

  const currentProvider = PROVIDERS[provider];
  const models = currentProvider?.models || [];

  return (
    <div className="node agent-node vectorshift-agent">
      <div className="agent-node-header">
        <div className="agent-node-title">
          <span className="agent-title-main">Agent</span>
          <span className="agent-title-id">{id}</span>
        </div>
        <div className="agent-node-actions">
          <button className="agent-action-btn" title="Minimize">−</button>
          <button className="agent-action-btn" title="Maximize">□</button>
          <button className="agent-action-btn" title="Settings">⚙</button>
          <button className="agent-action-btn" title="Link">⎗</button>
          <button className="agent-action-btn" title="Delete">✕</button>
        </div>
      </div>

      <div className="agent-node-content">
        {/* Inputs and Outputs */}
        <div className="agent-section">
          <div className="agent-section-header">
            <span>Inputs</span>
            <span>Outputs</span>
          </div>
          <table className="agent-io-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {inputs.map((inp, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      type="text"
                      className="agent-io-input"
                      value={inp.name}
                      onChange={(e) => handleInputChange(idx, 'name', e.target.value)}
                    />
                  </td>
                  <td>
                    <select
                      className="agent-io-select"
                      value={inp.type}
                      onChange={(e) => handleInputChange(idx, 'type', e.target.value)}
                    >
                      <option value="Text">Text</option>
                      <option value="Number">Number</option>
                      <option value="File">File</option>
                      <option value="Array">Array</option>
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      className="agent-io-input agent-io-value"
                      value={inp.value}
                      onChange={(e) => handleInputChange(idx, 'value', e.target.value)}
                      placeholder=""
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="agent-add-input" onClick={handleAddInput}>
            + Add Input
          </button>
        </div>

        {/* Provider */}
        <div className="agent-form-row">
          <label className="agent-label">Provider</label>
          <select
            className="agent-select"
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value);
              setModel(PROVIDERS[e.target.value]?.models[0] || '');
            }}
          >
            {Object.entries(PROVIDERS).map(([k, v]) => (
              <option key={k} value={k}>{v.name}</option>
            ))}
          </select>
        </div>

        {/* Model */}
        <div className="agent-form-row">
          <label className="agent-label">Model</label>
          <select
            className="agent-select"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            {models.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* Instructions */}
        <div className="agent-form-row agent-instructions">
          <label className="agent-label">Instructions</label>
          <div className="agent-instructions-info">
            You can use the following Agent inputs in your Agent instructions, just by typing {'{{'}
            {'}'}. Alternatively, you can add Agent inputs manually by typing "[[ ]]".
          </div>
          <textarea
            className="agent-textarea"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Enter agent instructions..."
          />
        </div>

        {/* Tools */}
        <div className="agent-form-row">
          <label className="agent-label">Tools</label>
          <button className="agent-add-input">+ Add Tool</button>
          <span className="agent-no-tools">No tools configured.</span>
        </div>

        {/* Error */}
        {hasEmptyInput && (
          <div className="agent-error">
            {errorFieldName} field is required
          </div>
        )}
      </div>

      {/* Handles */}
      {inputs.map((_, index) => (
        <Handle
          key={`in-${index}`}
          type="target"
          position={Position.Left}
          id={`${id}-input-${index}`}
          style={{ top: `${80 + index * 32}px` }}
          isConnectable={isConnectable}
        />
      ))}
      <Handle
        type="source"
        position={Position.Right}
        id={`${id}-output`}
        style={{ top: '50%', transform: 'translateY(-50%)' }}
        isConnectable={isConnectable}
      />
    </div>
  );
};
