// toolbar.js - VectorShift node selection sidebar

import { useState } from 'react';
import { DraggableNode } from './draggableNode';

const CATEGORY_TABS = [
  { id: 'start', label: 'Start' },
  { id: 'vectorshift', label: 'VectorShift' },
  { id: 'knowledge', label: 'Knowledge' },
  { id: 'ai', label: 'AI' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'logic', label: 'Logic' },
  { id: 'data', label: 'Data' },
  { id: 'chat', label: 'Chat' },
];

const START_NODES = [
  { type: 'customInput', label: 'Input', icon: '□' },
  { type: 'trigger', label: 'Trigger', icon: '⚡' },
  { type: 'start', label: 'Start', icon: '🚩' },
  { type: 'browserExtension', label: 'Browser Extension', icon: '🌐' },
  { type: 'customOutput', label: 'Output', icon: '□' },
  { type: 'note', label: 'Note', icon: '📄' },
  { type: 'group', label: 'Group', icon: '⊞' },
];

const VECTORSHIFT_NODES = [
  { type: 'workflow', label: 'Workflow', icon: '⇄' },
  { type: 'agent', label: 'Agent', icon: '🤖' },
  { type: 'table', label: 'Table', icon: '▦' },
];

const AI_NODES = [
  { type: 'openai', label: 'OpenAI', icon: '🤖' },
  { type: 'anthropic', label: 'Anthropic', icon: '🔍' },
  { type: 'cohere', label: 'Cohere', icon: '⚛' },
  { type: 'aws', label: 'AWS', icon: '☁' },
  { type: 'google', label: 'Google', icon: '🔵' },
  { type: 'azure', label: 'Azure', icon: 'Ⓜ' },
  { type: 'perplexity', label: 'Perplexity', icon: '🌐' },
  { type: 'xai', label: 'xAI', icon: '✕' },
  { type: 'opensource', label: 'Open Source', icon: '📂' },
  { type: 'custom', label: 'Custom', icon: '⚙' },
  { type: 'deepresearch', label: 'Deep Research', icon: '🔬' },
  { type: 'image', label: 'Image', icon: '🖼' },
  { type: 'audio', label: 'Audio', icon: '🔊' },
];

const INTEGRATIONS_NODES = [
  { type: 'airtable', label: 'Airtable', icon: '🗂' },
  { type: 'algolia', label: 'Algolia', icon: '🔍' },
  { type: 'apify', label: 'Apify', icon: '🎯' },
  { type: 'apollo', label: 'Apollo', icon: '⚡' },
  { type: 'asana', label: 'Asana', icon: '✓' },
  { type: 'aws_s3', label: 'AWSS3', icon: '☁' },
  { type: 'blandai', label: 'BlandAI', icon: '🎤' },
  { type: 'box', label: 'Box', icon: '📦' },
  { type: 'clickup', label: 'Clickup', icon: '📍' },
  { type: 'coda', label: 'Coda', icon: '📄' },
  { type: 'copper', label: 'Copper', icon: '💰' },
  { type: 'databricks', label: 'Databricks', icon: '🔢' },
  { type: 'datadog', label: 'Datadog', icon: '📊' },
  { type: 'discord', label: 'Discord', icon: '💬' },
  { type: 'dropbox', label: 'Dropbox', icon: '📁' },
  { type: 'elasticsearch', label: 'Elastic Search', icon: '🔍' },
];

const getNodesForCategory = (categoryId) => {
  switch (categoryId) {
    case 'start':
      return START_NODES;
    case 'vectorshift':
      return VECTORSHIFT_NODES;
    case 'ai':
      return AI_NODES;
    case 'integrations':
      return INTEGRATIONS_NODES;
    case 'knowledge':
    case 'logic':
    case 'data':
    case 'chat':
      return [];
    default:
      return START_NODES;
  }
};

export const PipelineToolbar = () => {
  const [activeCategory, setActiveCategory] = useState('start');
  const [searchQuery, setSearchQuery] = useState('');

  const nodes = getNodesForCategory(activeCategory);
  const filteredNodes = searchQuery
    ? nodes.filter(
        (n) =>
          n.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.type.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : nodes;

  return (
    <aside className="sidebar">
      <input
        type="text"
        className="search-nodes"
        placeholder="Q Search Nodes"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      <div className="category-tabs">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            className={`category-tab ${activeCategory === tab.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="nodes-section">
        {filteredNodes.length > 0 ? (
          <div className="nodes-grid">
            {filteredNodes.map((node) => (
              <DraggableNode
                key={`${activeCategory}-${node.type}`}
                type={node.type}
                label={node.label}
                icon={node.icon}
              />
            ))}
          </div>
        ) : (
          <p className="no-nodes">
            {searchQuery
              ? 'No matching nodes'
              : `${CATEGORY_TABS.find((t) => t.id === activeCategory)?.label} – Coming soon`}
          </p>
        )}
      </div>
    </aside>
  );
};
