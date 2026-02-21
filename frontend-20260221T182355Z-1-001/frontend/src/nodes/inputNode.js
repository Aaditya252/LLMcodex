// inputNode.js

import { useState, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { useStore } from '../store';

export const InputNode = ({ id, data, isConnectable }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [currName, setCurrName] = useState(data?.inputName || id.replace('customInput-', 'input_'));
  const [inputType, setInputType] = useState(data?.inputType || 'Text');

  useEffect(() => {
    updateNodeField(id, 'inputName', currName);
  }, [currName, id, updateNodeField]);

  useEffect(() => {
    updateNodeField(id, 'inputType', inputType);
  }, [inputType, id, updateNodeField]);

  const handleNameChange = (e) => {
    setCurrName(e.target.value);
  };

  const handleTypeChange = (e) => {
    setInputType(e.target.value);
  };

  return (
    <div className="node input-node">
      <div className="node-header">
        <div className="node-header-title">
          <span className="node-header-icon">📥</span>
          <span>Input</span>
        </div>
      </div>

      <div className="node-content">
        <div className="form-group">
          <label className="form-label">Input Name</label>
          <input
            type="text"
            className="form-input"
            value={currName}
            onChange={handleNameChange}
            placeholder="e.g., input_0"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Input Type</label>
          <select value={inputType} onChange={handleTypeChange} className="form-select">
            <option value="Text">Text</option>
            <option value="Number">Number</option>
            <option value="File">File</option>
            <option value="Array">Array</option>
            <option value="Object">Object</option>
          </select>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id={`${id}-value`}
        isConnectable={isConnectable}
      />
    </div>
  );
}
