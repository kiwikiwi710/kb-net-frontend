import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, { 
  Controls, 
  Background, 
  applyNodeChanges, 
  applyEdgeChanges,
  addEdge,
  ConnectionMode,
  ConnectionLineType, 
  Handle,
  Position,
  NodeResizer
} from 'reactflow';
import 'reactflow/dist/style.css';

const STANDARD_COLORS = ['#000000', '#E74C3C', '#E67E22', '#F1C40F', '#2ECC71', '#3498DB', '#2980B9', '#9B59B6', '#95A5A6', '#FFFFFF'];

// ==========================================
// 元件：下拉式調色盤
// ==========================================
const ColorPickerDropdown = ({ color, onChange, label, labelColor }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <div onClick={() => setIsOpen(!isOpen)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'white', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>
        <span style={{ fontSize: '12px', color: labelColor, fontWeight: 'bold' }}>{label}</span>
        <div style={{ width: '16px', height: '16px', backgroundColor: color, border: '1px solid #CCC', borderRadius: '2px' }} />
        <span style={{ fontSize: '10px', color: '#999' }}>▼</span>
      </div>
      {isOpen && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 199 }} onClick={() => setIsOpen(false)} />
          <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: '4px', padding: '10px', backgroundColor: 'white', border: '1px solid #CCC', borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 200, width: '140px' }}>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: 'bold' }}>標準色彩</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '10px' }}>
              {STANDARD_COLORS.map(c => (
                <div key={c} onClick={() => { onChange(c); setIsOpen(false); }} style={{ width: '20px', height: '20px', backgroundColor: c, cursor: 'pointer', border: color === c ? '2px solid #4A90E2' : '1px solid #DDD', borderRadius: '2px' }} />
              ))}
            </div>
            <div style={{ borderTop: '1px solid #EEE', paddingTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', color: '#666' }}>自訂...</span>
              <input type="color" value={color} onChange={(e) => onChange(e.target.value)} style={{ width: '20px', height: '20px', border: 'none', cursor: 'pointer', background: 'transparent' }} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ==========================================
// 元件：形狀選擇下拉選單 (Split Button)
// ==========================================
const ShapePickerDropdown = ({ selectedShape, onChange, isAddingNode, onActivate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const shapes = [
    { value: 'rect', label: '矩形', icon: '□' },
    { value: 'circle', label: '圓形', icon: '○' },
    { value: 'diamond', label: '菱形', icon: '◇' }
  ];
  const currentShape = shapes.find(s => s.value === selectedShape) || shapes[0];

  return (
    <div style={{ position: 'relative', display: 'flex', border: '1px solid #AED6F1', borderRadius: '4px', backgroundColor: 'white' }}>
      <button
        onClick={onActivate}
        style={{
          padding: '4px 8px', backgroundColor: isAddingNode ? '#AED6F1' : 'white',
          color: '#2874A6', border: 'none', cursor: 'pointer', fontWeight: 'bold',
          display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px',
          borderTopLeftRadius: '3px', borderBottomLeftRadius: '3px'
        }}
      >
        ➕ 繪製 {currentShape.icon}
      </button>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: '4px 6px', backgroundColor: isAddingNode ? '#AED6F1' : 'white',
          borderLeft: '1px solid #AED6F1', cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          borderTopRightRadius: '3px', borderBottomRightRadius: '3px'
        }}
      >
        <span style={{ fontSize: '10px', color: '#2874A6' }}>▼</span>
      </div>

      {isOpen && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 199 }} onClick={() => setIsOpen(false)} />
          <div style={{
            position: 'absolute', top: '100%', left: 0, marginTop: '4px',
            backgroundColor: 'white', border: '1px solid #CCC', borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 200, width: '100px', overflow: 'hidden'
          }}>
            {shapes.map(s => (
              <div
                key={s.value}
                onClick={() => { onChange(s.value); onActivate(); setIsOpen(false); }}
                style={{
                  padding: '8px 12px', cursor: 'pointer', fontSize: '13px', color: '#333',
                  backgroundColor: selectedShape === s.value ? '#F0F8FF' : 'white',
                  display: 'flex', alignItems: 'center', gap: '8px'
                }}
              >
                <span style={{ color: '#2874A6', fontWeight: 'bold' }}>{s.icon}</span> {s.label}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// ==========================================
// 自定義節點 - 觀點框與圖片
// ==========================================
const CustomIdeaNode = ({ id, data, selected }) => {
  const getShapeStyle = () => {
    switch(data.shape) {
      case 'circle': return { borderRadius: '50%' };
      case 'diamond': return { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' };
      default: return { borderRadius: '4px' };
    }
  };

  return (
    <div style={{ 
      width: '100%', height: '100%', minWidth: '80px', minHeight: '40px', 
      position: 'relative', border: selected ? '2px solid #4A90E2' : '1px solid #333', 
      backgroundColor: data.bgColor || 'white', 
      display: 'flex', flexDirection: 'column', boxSizing: 'border-box',
      ...getShapeStyle()
    }}>
      <NodeResizer color="#4A90E2" isVisible={selected} minWidth={80} minHeight={40} />
      <Handle type="source" position={Position.Top} id="top" className="custom-handle top" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="custom-handle bottom" />
      <Handle type="source" position={Position.Left} id="left" className="custom-handle left" />
      <Handle type="source" position={Position.Right} id="right" className="custom-handle right" />
      <textarea
        value={data.label || ''}
        onChange={(e) => data.updateText && data.updateText(id, e.target.value)}
        placeholder="..."
        style={{
          width: '100%', height: '100%', border: 'none', outline: 'none', resize: 'none',
          background: 'transparent', color: data.color || '#333', fontSize: `${data.fontSize || 14}px`,
          padding: data.shape === 'diamond' ? '20%' : '10px', 
          boxSizing: 'border-box', fontFamily: 'inherit', textAlign: 'center',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}
      />
    </div>
  );
};

const CustomImageNode = ({ id, data, selected }) => (
  <div style={{ width: '100%', height: '100%', minWidth: '100px', minHeight: '100px', position: 'relative', border: selected ? '2px solid #4A90E2' : 'none', padding: 0, background: 'transparent', boxSizing: 'border-box', overflow: 'visible' }}>
    <NodeResizer color="#4A90E2" isVisible={selected} minWidth={100} minHeight={100} />
    <Handle type="source" position={Position.Top} id="top" className="custom-handle top" />
    <Handle type="source" position={Position.Bottom} id="bottom" className="custom-handle bottom" />
    <Handle type="source" position={Position.Left} id="left" className="custom-handle left" />
    <Handle type="source" position={Position.Right} id="right" className="custom-handle right" />
    <img src={data.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
  </div>
);

const nodeTypes = { customIdea: CustomIdeaNode, customImage: CustomImageNode };

const initialNodes = [
  { id: '1', type: 'customIdea', position: { x: 100, y: 150 }, style: { width: 200, height: 80 }, data: { label: '矩形觀點', shape: 'rect' } },
  { id: '2', type: 'customIdea', position: { x: 400, y: 150 }, style: { width: 150, height: 150 }, data: { label: '圓形觀點', shape: 'circle' } }
];

export default function KBBoard() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState([]);
  const [rfInstance, setRfInstance] = useState(null); 
  
  // 工具列狀態
  const [edgeStyle, setEdgeStyle] = useState('solid'); 
  const [textColor, setTextColor] = useState('#333333'); 
  const [fontSize, setFontSize] = useState(14); 
  const [drawColor, setDrawColor] = useState('#E74C3C'); 
  const [selectedShape, setSelectedShape] = useState('rect'); 
  
  const [lines, setLines] = useState([]); 
  
  // ✨ 新增橡皮擦模式狀態
  const [isDrawMode, setIsDrawMode] = useState(false);
  const [isEraserMode, setIsEraserMode] = useState(false); 
  const [isAddingNode, setIsAddingNode] = useState(false); 
  
  const [drawStart, setDrawStart] = useState(null);
  const [currentMouse, setCurrentMouse] = useState(null);
  const [currentLine, setCurrentLine] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [menu, setMenu] = useState(null); 

  const onNodesChange = useCallback((changes) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
  const onEdgesChange = useCallback((changes) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);
  const onConnect = useCallback((params) => {
    const newEdge = { type: 'smoothstep', ...params, animated: edgeStyle === 'dashed', style: { strokeWidth: 2, ...(edgeStyle === 'dashed' ? { strokeDasharray: '5,5' } : {}) } };
    setEdges((eds) => addEdge(newEdge, eds));
  }, [edgeStyle]);

  const updateText = useCallback((id, text) => setNodes((nds) => nds.map((n) => n.id === id ? { ...n, data: { ...n.data, label: text } } : n)), []);
  const nodesWithData = nodes.map(n => ({ ...n, data: { ...n.data, updateText } }));

  const getLocalMousePos = (e) => { const rect = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - rect.left, y: e.clientY - rect.top }; };

  const handlePointerDown = (e) => {
    setMenu(null); 
    const localPos = getLocalMousePos(e);
    if (isAddingNode && rfInstance) { setDrawStart({ local: localPos, global: { x: e.clientX, y: e.clientY } }); setCurrentMouse(localPos); } 
    else if (isDrawMode) { setCurrentLine([localPos]); }
  };

  const handlePointerMove = (e) => {
    const localPos = getLocalMousePos(e);
    if (isAddingNode && drawStart) setCurrentMouse(localPos);
    else if (isDrawMode && currentLine) setCurrentLine([...currentLine, localPos]);
  };

  const handlePointerUp = (e) => {
    if (isAddingNode && drawStart && rfInstance) {
      const startPosFlow = rfInstance.screenToFlowPosition(drawStart.global);
      const endPosFlow = rfInstance.screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const width = Math.abs(endPosFlow.x - startPosFlow.x);
      const height = Math.abs(endPosFlow.y - startPosFlow.y);
      
      const newNode = {
        id: `node-${Date.now()}`, type: 'customIdea',
        position: { x: Math.min(startPosFlow.x, endPosFlow.x), y: Math.min(startPosFlow.y, endPosFlow.y) },
        style: { width: Math.max(80, width), height: Math.max(40, height) },
        data: { label: '', color: textColor, fontSize: fontSize, shape: selectedShape } 
      };
      setNodes((nds) => [...nds, newNode]);
      setIsAddingNode(false); setDrawStart(null); setCurrentMouse(null);
    } 
    else if (isDrawMode && currentLine) {
      setLines([...lines, { id: `line-${Date.now()}`, points: currentLine, color: drawColor }]);
      setCurrentLine(null);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && rfInstance) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const aspectRatio = img.naturalWidth / img.naturalHeight;
          const w = 300; const h = w / aspectRatio;
          const bounds = document.querySelector('.react-flow').getBoundingClientRect();
          const position = rfInstance.screenToFlowPosition({ x: bounds.left + bounds.width/2 - w/2, y: bounds.top + bounds.height/2 - h/2 });
          setNodes((nds) => [...nds, { id: `img-${Date.now()}`, type: 'customImage', position, data: { url: event.target.result }, style: { width: w, height: h } }]);
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const btnStyle = { padding: '6px 12px', borderRadius: '4px', border: '1px solid #CCC', cursor: 'pointer', fontSize: '13px', backgroundColor: 'white' };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#FAFAFA', overflow: 'hidden' }}>
      
      {/* 工具列 */}
      <div style={{ padding: '8px 16px', backgroundColor: 'white', borderBottom: '1px solid #EAEAEA', display: 'flex', gap: '16px', alignItems: 'center', zIndex: 100 }}>
        <h3 style={{ margin: 0, color: '#333', fontSize: '18px', fontWeight: 'bold' }}>📝 KB-Net</h3>
        
        {/* ✨ 選擇模式：關閉繪製、新增節點與橡皮擦 */}
        <button onClick={() => { setIsDrawMode(false); setIsAddingNode(false); setIsEraserMode(false); }} style={{ ...btnStyle, backgroundColor: (!isDrawMode && !isAddingNode && !isEraserMode) ? '#EAEAEA' : 'white' }}>🖐️ 選擇</button>

        {/* 🟨 手繪與橡皮擦區 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 10px', backgroundColor: '#FFF9E6', border: '1px solid #FFE0B2', borderRadius: '8px' }}>
          <button onClick={() => { setIsDrawMode(true); setIsEraserMode(false); setIsAddingNode(false); }} style={{ ...btnStyle, backgroundColor: isDrawMode ? '#FFE0B2' : 'white' }}>✏️ 手繪</button>
          
          <div style={{ border: '1px solid #F5CBA7', borderRadius: '4px' }}>
            <ColorPickerDropdown label="筆色" color={drawColor} onChange={setDrawColor} labelColor="#D68910" />
          </div>
          
          {/* ✨ 橡皮擦按鈕 */}
          <button onClick={() => { setIsEraserMode(true); setIsDrawMode(false); setIsAddingNode(false); }} style={{ ...btnStyle, backgroundColor: isEraserMode ? '#FADBD8' : 'white', borderColor: isEraserMode ? '#E74C3C' : '#CCC', color: isEraserMode ? '#E74C3C' : '#333', fontWeight: isEraserMode ? 'bold' : 'normal' }}>
            🧽 橡皮擦
          </button>
        </div>

        {/* 🟦 物件區 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 10px', backgroundColor: '#F0F8FF', border: '1px solid #AED6F1', borderRadius: '8px' }}>
          <ShapePickerDropdown 
            selectedShape={selectedShape} onChange={setSelectedShape} isAddingNode={isAddingNode} 
            onActivate={() => { setIsAddingNode(true); setIsDrawMode(false); setIsEraserMode(false); setMenu(null); }} 
          />
          <div style={{ border: '1px solid #AED6F1', borderRadius: '4px' }}>
            <ColorPickerDropdown label="文字" color={textColor} onChange={setTextColor} labelColor="#2874A6" />
          </div>
          <select value={edgeStyle} onChange={(e) => setEdgeStyle(e.target.value)} style={{ ...btnStyle, borderColor: '#AED6F1' }}>
            <option value="solid">實線</option>
            <option value="dashed">虛線</option>
          </select>
          <label style={{ ...btnStyle, cursor: 'pointer', borderColor: '#AED6F1', color: '#2874A6' }}>🖼️ 圖片<input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} /></label>
        </div>
        
        <div style={{ flex: 1 }} />
        <button onClick={() => setShowResults(true)} style={{ ...btnStyle, backgroundColor: '#F5A623', color: 'white', border: 'none', fontWeight: 'bold' }}>✨ 生成整合</button>
      </div>

      <div style={{ flex: 1, position: 'relative' }}>
        {(isDrawMode || isAddingNode) && (
          <div onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp}
            style={{ position: 'absolute', inset: 0, zIndex: 10, cursor: 'crosshair', touchAction: 'none' }} />
        )}
        
        {isAddingNode && drawStart && currentMouse && (() => {
          const w = Math.max(1, Math.abs(currentMouse.x - drawStart.local.x));
          const h = Math.max(1, Math.abs(currentMouse.y - drawStart.local.y));
          const left = Math.min(drawStart.local.x, currentMouse.x);
          const top = Math.min(drawStart.local.y, currentMouse.y);
          
          return (
            <div style={{ position: 'absolute', left, top, width: w, height: h, zIndex: 15, pointerEvents: 'none' }}>
              <svg width="100%" height="100%" style={{ display: 'block', overflow: 'visible' }}>
                {selectedShape === 'rect' && <rect x="1" y="1" width={w-2} height={h-2} rx="4" fill="rgba(74, 144, 226, 0.1)" stroke="#4A90E2" strokeWidth="2" strokeDasharray="5,5" />}
                {selectedShape === 'circle' && <ellipse cx={w/2} cy={h/2} rx={Math.max(0, (w-2)/2)} ry={Math.max(0, (h-2)/2)} fill="rgba(74, 144, 226, 0.1)" stroke="#4A90E2" strokeWidth="2" strokeDasharray="5,5" />}
                {selectedShape === 'diamond' && <polygon points={`${w/2},1 ${w-1},${h/2} ${w/2},${h-1} 1,${h/2}`} fill="rgba(74, 144, 226, 0.1)" stroke="#4A90E2" strokeWidth="2" strokeDasharray="5,5" />}
              </svg>
            </div>
          );
        })()}
        
        {/* ✨ 橡皮擦感應區優化 ✨ */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 }}>
          {lines.map((line) => (
            <g key={line.id}>
              {/* 將隱形感應線加粗到 25px，讓橡皮擦更好擦 */}
              <polyline 
                points={line.points.map(p => `${p.x},${p.y}`).join(' ')} 
                fill="none" stroke="transparent" strokeWidth="25" strokeLinecap="round" 
                pointerEvents={(!isDrawMode && !isAddingNode) ? "stroke" : "none"}
                style={{ cursor: isEraserMode ? 'crosshair' : (!isDrawMode && !isAddingNode ? 'pointer' : 'default') }}
                
                // 點擊刪除 (橡皮擦模式 或 點選選單)
                onPointerDown={(e) => {
                  if (isEraserMode) {
                    e.stopPropagation();
                    setLines(lns => lns.filter(l => l.id !== line.id));
                  } else if (!isAddingNode && !isDrawMode) {
                    e.stopPropagation();
                    setMenu({ type: 'line', id: line.id, x: e.clientX, y: e.clientY });
                  }
                }}
                
                // 🌟 按住滑鼠滑過去直接刪除 (真實橡皮擦手感)
                onPointerEnter={(e) => {
                  if (isEraserMode && e.buttons === 1) {
                    e.stopPropagation();
                    setLines(lns => lns.filter(l => l.id !== line.id));
                  }
                }}
              />
              <polyline points={line.points.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke={line.color} strokeWidth="3" strokeLinecap="round" pointerEvents="none" />
            </g>
          ))}
          {currentLine && isDrawMode && <polyline points={currentLine.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke={drawColor} strokeWidth="3" strokeLinecap="round" />}
        </svg>

        <ReactFlow
          nodes={nodesWithData} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect}
          onInit={setRfInstance} 
          
          // ✨ 確保橡皮擦模式下，拖曳畫布不會互相干擾
          panOnDrag={!isDrawMode && !isAddingNode && !isEraserMode} 
          zoomOnScroll={!isDrawMode && !isAddingNode && !isEraserMode} 
          selectionOnDrag={!isDrawMode && !isAddingNode && !isEraserMode}
          
          fitView nodeTypes={nodeTypes} connectionMode={ConnectionMode.Loose} connectionRadius={40} 
          connectionLineType={ConnectionLineType.SmoothStep} snapToHandle={true}
        >
          <Background color="#f0f0f0" gap={20} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}