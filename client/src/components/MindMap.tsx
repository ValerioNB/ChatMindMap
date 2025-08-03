import { useCallback, useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  NodeTypes,
} from 'reactflow';
import { Search, Maximize2 } from 'lucide-react';
import 'reactflow/dist/style.css';

interface MindMapProps {
  data: {
    nodes: Array<{
      id: string;
      label: string;
      type: 'central' | 'branch' | 'leaf';
      color: string;
      position: { x: number; y: number };
    }>;
    edges: Array<{
      id: string;
      source: string;
      target: string;
    }>;
  };
}

// Custom node component
const CustomNode = ({ data }: { data: any }) => {
  const getNodeStyle = (nodeType: string, color: string) => {
    const baseClasses = "px-4 py-2 rounded-lg font-medium text-center shadow-sm border";
    
    switch (nodeType) {
      case 'central':
        return `${baseClasses} bg-primary text-white border-primary text-lg min-w-32`;
      case 'branch':
        return `${baseClasses} bg-blue-100 text-blue-800 border-blue-200 text-sm`;
      case 'leaf':
        return `${baseClasses} bg-gray-50 text-gray-700 border-gray-200 text-xs`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 border-gray-300`;
    }
  };

  return (
    <div className={getNodeStyle(data.nodeType, data.color)}>
      <div>{data.label}</div>
    </div>
  );
};

const nodeTypes: NodeTypes = {
  custom: CustomNode,
};

export default function MindMap({ data }: MindMapProps) {
  // Convert mind map data to ReactFlow format
  const initialNodes: Node[] = useMemo(() => 
    data.nodes.map(node => ({
      id: node.id,
      type: 'custom',
      position: node.position,
      data: {
        label: node.label,
        nodeType: node.type,
        color: node.color,
      },
    })), [data.nodes]
  );

  const initialEdges: Edge[] = useMemo(() =>
    data.edges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: 'smoothstep',
      style: { stroke: '#6B7280', strokeWidth: 2, opacity: 0.6 },
    })), [data.edges]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  if (!data.nodes || data.nodes.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-neutral">Mappa Mentale</h3>
        </div>
        <div className="h-96 bg-gray-50 flex items-center justify-center">
          <p className="text-gray-500">Carica una conversazione per generare la mappa mentale</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral">Mappa Mentale</h3>
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
              <Search className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      
      <div className="h-96 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          attributionPosition="bottom-left"
        >
          <Controls />
          <Background color="#f3f4f6" gap={20} />
        </ReactFlow>
      </div>
    </div>
  );
}
