// ui.js
// Displays the drag-and-drop UI
// --------------------------------------------------

import { useState, useRef, useCallback } from 'react';
import ReactFlow, { Controls, Background, MiniMap } from 'reactflow';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { InputNode } from './nodes/inputNode';
import { LLMNode } from './nodes/llmNode';
import { OutputNode } from './nodes/outputNode';
import { TextNode } from './nodes/textNode';
import { AgentNode } from './nodes/agentNode';

import 'reactflow/dist/style.css';

const gridSize = 20;
const proOptions = { hideAttribution: true };
const nodeTypes = {
  customInput: InputNode,
  llm: LLMNode,
  customOutput: OutputNode,
  text: TextNode,
  agent: AgentNode,
  workflow: AgentNode, // Placeholder for workflow node
  table: AgentNode, // Placeholder for table node
  // AI Provider Nodes
  openai: LLMNode,
  anthropic: LLMNode,
  cohere: LLMNode,
  aws: LLMNode,
  google: LLMNode,
  azure: LLMNode,
  perplexity: LLMNode,
  xai: LLMNode,
  opensource: InputNode,
  custom: InputNode,
  deepresearch: InputNode,
  image: InputNode,
  audio: InputNode,
  // Integration Nodes
  airtable: InputNode,
  algolia: InputNode,
  apify: InputNode,
  apollo: InputNode,
  asana: InputNode,
  aws_s3: InputNode,
  blandai: InputNode,
  box: InputNode,
  clickup: InputNode,
  coda: InputNode,
  copper: InputNode,
  databricks: InputNode,
  datadog: InputNode,
  discord: InputNode,
  dropbox: InputNode,
  elasticsearch: InputNode,
  // Start tab nodes
  trigger: InputNode,
  start: InputNode,
  browserExtension: InputNode,
  note: InputNode,
  group: InputNode,
};

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
  getNodeID: state.getNodeID,
  addNode: state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
  setSelectedNode: state.setSelectedNode,
});

export const PipelineUI = () => {
    const reactFlowWrapper = useRef(null);
    const [reactFlowInstance, setReactFlowInstance] = useState(null);
    const {
      nodes,
      edges,
      getNodeID,
      addNode,
      onNodesChange,
      onEdgesChange,
      onConnect,
      setSelectedNode,
    } = useStore(selector, shallow);

    const onNodeClick = useCallback((_, node) => {
      setSelectedNode(node);
    }, [setSelectedNode]);

    const onPaneClick = useCallback(() => {
      setSelectedNode(null);
    }, [setSelectedNode]);

    const getInitNodeData = (nodeID, type) => {
      let nodeData = { id: nodeID, nodeType: `${type}` };
      return nodeData;
    }

    const onDrop = useCallback(
        (event) => {
          event.preventDefault();
    
          const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
          if (event?.dataTransfer?.getData('application/reactflow')) {
            const appData = JSON.parse(event.dataTransfer.getData('application/reactflow'));
            const type = appData?.nodeType;
      
            // check if the dropped element is valid
            if (typeof type === 'undefined' || !type) {
              return;
            }
      
            const position = reactFlowInstance.project({
              x: event.clientX - reactFlowBounds.left,
              y: event.clientY - reactFlowBounds.top,
            });

            const nodeID = getNodeID(type);
            const newNode = {
              id: nodeID,
              type,
              position,
              data: getInitNodeData(nodeID, type),
            };
      
            addNode(newNode);
          }
        },
        [reactFlowInstance, getNodeID, addNode]
    );

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    return (
        <div ref={reactFlowWrapper} style={{width: '100%', height: '100%'}}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onNodeClick={onNodeClick}
                onPaneClick={onPaneClick}
                onInit={setReactFlowInstance}
                nodeTypes={nodeTypes}
                proOptions={proOptions}
                snapGrid={[gridSize, gridSize]}
                connectionLineType='smoothstep'
            >
                <Background color="#d1d5db" gap={gridSize} />
                <Controls />
                <MiniMap style={{
                  backgroundColor: '#f3f4f6',
                  border: '1px solid #d1d5db',
                }} />
            </ReactFlow>
        </div>
    )
}
