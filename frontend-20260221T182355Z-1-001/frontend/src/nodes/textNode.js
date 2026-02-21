// textNode.js

import { useState, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { useStore } from '../store';

export const TextNode = ({ id, data, isConnectable }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [currText, setCurrText] = useState(data?.text || '{{input}}');

  useEffect(() => {
    updateNodeField(id, 'text', currText);
  }, [currText, id, updateNodeField]);

  const handleTextChange = (e) => {
    setCurrText(e.target.value);
  };

  return (
    <div className="node text-node">
      <div className="node-header">
        <div className="node-header-title">
          <span className="node-header-icon">📝</span>
          <span>Text</span>
        </div>
      </div>

      <div className="node-content">
        <div className="form-group">
          <label className="form-label">Text Content</label>
          <textarea
            className="form-textarea"
            value={currText}
            onChange={handleTextChange}
            placeholder="Enter text or use {{input}} to reference other nodes"
            style={{ minHeight: '80px' }}
          />
          <small style={{ color: '#9ca3af', fontSize: '11px', marginTop: '4px', display: 'block' }}>
            💡 Tip: Use &#123;&#123;variable_name&#125;&#125; to reference other node outputs
          </small>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id={`${id}-output`}
        isConnectable={isConnectable}
      />
    </div>
  );
}
