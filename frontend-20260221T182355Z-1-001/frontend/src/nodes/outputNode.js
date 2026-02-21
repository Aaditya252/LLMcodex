// outputNode.js

import { useState, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { useStore } from '../store';

export const OutputNode = ({ id, data, isConnectable }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [currName, setCurrName] = useState(data?.outputName || id.replace('customOutput-', 'output_'));
  const [outputType, setOutputType] = useState(data?.outputType || 'Text');

  useEffect(() => {
    updateNodeField(id, 'outputName', currName);
  }, [currName, id, updateNodeField]);

  useEffect(() => {
    updateNodeField(id, 'outputType', outputType);
  }, [outputType, id, updateNodeField]);

  const handleNameChange = (e) => {
    setCurrName(e.target.value);
  };

  const handleTypeChange = (e) => {
    setOutputType(e.target.value);
  };

  return (
    <div className="node output-node">
      <div className="node-header">
        <div className="node-header-title">
          <span className="node-header-icon">📤</span>
          <span>Output</span>
        </div>
      </div>

      <div className="node-content">
        <div className="form-group">
          <label className="form-label">Output Name</label>
          <input
            type="text"
            className="form-input"
            value={currName}
            onChange={handleNameChange}
            placeholder="e.g., output_0"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Output Type</label>
          <select value={outputType} onChange={handleTypeChange} className="form-select">
            <option value="Text">Text</option>
            <option value="Number">Number</option>
            <option value="Image">Image</option>
            <option value="File">File</option>
            <option value="Array">Array</option>
            <option value="Object">Object</option>
          </select>
        </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        id={`${id}-value`}
        isConnectable={isConnectable}
      />
    </div>
  );
}
