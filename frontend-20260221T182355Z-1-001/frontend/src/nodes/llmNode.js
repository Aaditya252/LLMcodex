// llmNode.js

import { Handle, Position } from 'reactflow';
import { useState, useEffect } from 'react';
import { useStore } from '../store';

const PROVIDERS = {
  openai: { name: 'OpenAI', icon: '🤖', models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'gpt-3.5'] },
  anthropic: { name: 'Anthropic', icon: '🔍', models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'] },
  cohere: { name: 'Cohere', icon: '⚛', models: ['command', 'command-light'] },
};

export const LLMNode = ({ id, data, isConnectable }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [provider, setProvider] = useState(data?.provider || 'openai');
  const [model, setModel] = useState(data?.model || 'gpt-3.5-turbo');
  const [systemPrompt, setSystemPrompt] = useState(data?.systemPrompt || 'You are a helpful assistant.');
  const [temperature, setTemperature] = useState(data?.temperature || 0.7);

  useEffect(() => {
    updateNodeField(id, 'provider', provider);
  }, [provider, id, updateNodeField]);

  useEffect(() => {
    updateNodeField(id, 'model', model);
  }, [model, id, updateNodeField]);

  useEffect(() => {
    updateNodeField(id, 'systemPrompt', systemPrompt);
  }, [systemPrompt, id, updateNodeField]);

  useEffect(() => {
    updateNodeField(id, 'temperature', temperature);
  }, [temperature, id, updateNodeField]);

  const currentProvider = PROVIDERS[provider];
  const models = currentProvider?.models || [];

  return (
    <div className="node llm-node">
      <div className="node-header">
        <div className="node-header-title">
          <span className="node-header-icon">🔮</span>
          <span>LLM</span>
        </div>
      </div>

      <div className="node-content">
        {/* Provider Selection */}
        <div className="form-group">
          <label className="form-label">Provider</label>
          <select
            className="form-select"
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value);
              setModel(PROVIDERS[e.target.value]?.models[0] || '');
            }}
          >
            {Object.entries(PROVIDERS).map(([key, value]) => (
              <option key={key} value={key}>
                {value.name}
              </option>
            ))}
          </select>
        </div>

        {/* Model Selection */}
        <div className="form-group">
          <label className="form-label">Model</label>
          <select className="form-select" value={model} onChange={(e) => setModel(e.target.value)}>
            {models.map((modelName) => (
              <option key={modelName} value={modelName}>
                {modelName}
              </option>
            ))}
          </select>
        </div>

        {/* System Prompt */}
        <div className="form-group">
          <label className="form-label">System Prompt</label>
          <textarea
            className="form-textarea"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="Enter system prompt for the LLM"
          />
        </div>

        {/* Temperature */}
        <div className="form-group">
          <label className="form-label">Temperature: {temperature.toFixed(2)}</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            className="form-input"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
          />
          <small style={{ color: '#9ca3af', fontSize: '11px', marginTop: '4px', display: 'block' }}>
            Lower = more deterministic, Higher = more creative
          </small>
        </div>
      </div>

      {/* Input Handles */}
      <Handle
        type="target"
        position={Position.Left}
        id={`${id}-system`}
        style={{ top: `33%` }}
        isConnectable={isConnectable}
      />
      <Handle
        type="target"
        position={Position.Left}
        id={`${id}-prompt`}
        style={{ top: `66%` }}
        isConnectable={isConnectable}
      />

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        id={`${id}-response`}
        isConnectable={isConnectable}
      />
    </div>
  );
}
