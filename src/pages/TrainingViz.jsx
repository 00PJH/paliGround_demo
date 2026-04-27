import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import './TrainingViz.css';

// Neural Network Layers for visualization
const NETWORK_LAYERS = [
  { name: 'Input', nodes: 4, color: '#4f8eff' },
  { name: 'Embedding', nodes: 8, color: '#60a5fa' },
  { name: 'Attention', nodes: 6, color: '#a78bfa' },
  { name: 'FFN', nodes: 8, color: '#818cf8' },
  { name: 'LayerNorm', nodes: 6, color: '#c084fc' },
  { name: 'Output', nodes: 3, color: '#f472b6' },
];

function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

export default function TrainingViz() {
  const canvasRef = useRef(null);
  const [isTraining, setIsTraining] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(2.45);
  const [accuracy, setAccuracy] = useState(0.12);
  const [lossHistory, setLossHistory] = useState([2.45]);
  const [accHistory, setAccHistory] = useState([0.12]);
  const [weights, setWeights] = useState([]);
  const [activations, setActivations] = useState([]);
  const animFrameRef = useRef(null);
  const trainingRef = useRef(false);

  // Initialize weights
  useEffect(() => {
    const initialWeights = [];
    const initialActivations = [];
    for (let l = 0; l < NETWORK_LAYERS.length - 1; l++) {
      const layerWeights = [];
      for (let i = 0; i < NETWORK_LAYERS[l].nodes; i++) {
        for (let j = 0; j < NETWORK_LAYERS[l + 1].nodes; j++) {
          layerWeights.push(Math.random() * 2 - 1);
        }
      }
      initialWeights.push(layerWeights);
    }
    for (let l = 0; l < NETWORK_LAYERS.length; l++) {
      initialActivations.push(Array(NETWORK_LAYERS[l].nodes).fill(0.5));
    }
    setWeights(initialWeights);
    setActivations(initialActivations);
  }, []);

  // Draw network on canvas
  const drawNetwork = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    const layerSpacing = w / (NETWORK_LAYERS.length + 1);
    const nodeRadius = Math.min(14, w / 50);
    const positions = [];

    // Calculate positions
    NETWORK_LAYERS.forEach((layer, li) => {
      const x = layerSpacing * (li + 1);
      const layerPositions = [];
      const totalHeight = (layer.nodes - 1) * (nodeRadius * 3.5);
      const startY = (h - totalHeight) / 2;

      for (let ni = 0; ni < layer.nodes; ni++) {
        layerPositions.push({ x, y: startY + ni * (nodeRadius * 3.5) });
      }
      positions.push(layerPositions);
    });

    // Draw connections
    for (let l = 0; l < positions.length - 1; l++) {
      for (let i = 0; i < positions[l].length; i++) {
        for (let j = 0; j < positions[l + 1].length; j++) {
          const weightIdx = i * positions[l + 1].length + j;
          const w_val = weights[l] ? weights[l][weightIdx] || 0 : 0;
          const absW = Math.abs(w_val);
          const alpha = Math.min(0.8, absW * 0.5 + 0.05);

          ctx.beginPath();
          ctx.moveTo(positions[l][i].x, positions[l][i].y);
          ctx.lineTo(positions[l + 1][j].x, positions[l + 1][j].y);
          ctx.strokeStyle = w_val > 0
            ? `rgba(79, 142, 255, ${alpha})`
            : `rgba(248, 113, 113, ${alpha})`;
          ctx.lineWidth = Math.max(0.3, absW * 1.5);
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    positions.forEach((layerPos, li) => {
      layerPos.forEach((pos, ni) => {
        const act = activations[li] ? activations[li][ni] || 0.5 : 0.5;

        // Glow
        const gradient = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, nodeRadius * 2);
        gradient.addColorStop(0, `${NETWORK_LAYERS[li].color}${Math.round(act * 60).toString(16).padStart(2, '0')}`);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(pos.x - nodeRadius * 2, pos.y - nodeRadius * 2, nodeRadius * 4, nodeRadius * 4);

        // Node
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, nodeRadius, 0, Math.PI * 2);
        ctx.fillStyle = NETWORK_LAYERS[li].color;
        ctx.globalAlpha = 0.2 + act * 0.8;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = NETWORK_LAYERS[li].color;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Value
        ctx.fillStyle = '#e2e8f4';
        ctx.font = `${Math.max(8, nodeRadius * 0.7)}px "JetBrains Mono"`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(act.toFixed(2), pos.x, pos.y);
      });

      // Layer label
      const midY = h - 20;
      const midX = layerSpacing * (li + 1);
      ctx.fillStyle = '#8892a8';
      ctx.font = '11px "Space Grotesk"';
      ctx.textAlign = 'center';
      ctx.fillText(NETWORK_LAYERS[li].name, midX, midY);
    });
  }, [weights, activations]);

  useEffect(() => {
    drawNetwork();
    window.addEventListener('resize', drawNetwork);
    return () => window.removeEventListener('resize', drawNetwork);
  }, [drawNetwork]);

  // Training simulation
  const trainStep = useCallback(() => {
    if (!trainingRef.current) return;

    setEpoch(prev => {
      const newEpoch = prev + 1;

      // Simulate loss decrease and accuracy increase
      setLoss(prev => {
        const newLoss = Math.max(0.08, prev * (0.92 + Math.random() * 0.06));
        setLossHistory(h => [...h.slice(-49), newLoss]);
        return newLoss;
      });

      setAccuracy(prev => {
        const newAcc = Math.min(0.98, prev + (1 - prev) * (0.05 + Math.random() * 0.04));
        setAccHistory(h => [...h.slice(-49), newAcc]);
        return newAcc;
      });

      // Update weights
      setWeights(prev => prev.map(layer =>
        layer.map(w => w + (Math.random() - 0.5) * 0.1 * Math.max(0.1, 1 - newEpoch / 100))
      ));

      // Update activations
      setActivations(prev => prev.map((layer, li) =>
        layer.map(() => sigmoid((Math.random() - 0.3) * (2 + newEpoch * 0.05)))
      ));

      return newEpoch;
    });

    setTimeout(() => {
      if (trainingRef.current) trainStep();
    }, 800);
  }, []);

  const toggleTraining = () => {
    if (isTraining) {
      trainingRef.current = false;
      setIsTraining(false);
    } else {
      trainingRef.current = true;
      setIsTraining(true);
      trainStep();
    }
  };

  const resetTraining = () => {
    trainingRef.current = false;
    setIsTraining(false);
    setEpoch(0);
    setLoss(2.45);
    setAccuracy(0.12);
    setLossHistory([2.45]);
    setAccHistory([0.12]);
  };

  // Draw mini chart
  const drawChart = (data, color, label, canvasId) => {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (data.length < 2) return;

    const max = Math.max(...data) * 1.1;
    const min = Math.min(...data) * 0.9;
    const range = max - min || 1;

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 4; i++) {
      const y = (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Fill
    ctx.beginPath();
    data.forEach((val, i) => {
      const x = (w / (data.length - 1)) * i;
      const y = h - ((val - min) / range) * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, color + '30');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Line
    ctx.beginPath();
    data.forEach((val, i) => {
      const x = (w / (data.length - 1)) * i;
      const y = h - ((val - min) / range) * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Current dot
    const lastX = w;
    const lastY = h - ((data[data.length - 1] - min) / range) * h;
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };

  useEffect(() => {
    drawChart(lossHistory, '#f87171', 'Loss', 'loss-chart');
    drawChart(accHistory, '#34d399', 'Accuracy', 'acc-chart');
  }, [lossHistory, accHistory]);

  return (
    <div className="training-viz">
      <div className="container">
        <motion.div
          className="training-viz__header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="badge badge--purple">📊 Real-time Visualization</span>
          <h1>LLM 학습 과정 시각화</h1>
          <p className="training-viz__desc">
            가중치 업데이트와 활성화 값의 변화를 실시간으로 관찰하세요. 
            노드의 밝기는 활성화 정도를, 연결선의 색상과 굵기는 가중치를 나타냅니다.
            수십억 파라미터 중 대표 레이어를 추출해 구조적 흐름을 직관적으로 표현합니다.
          </p>
        </motion.div>

        <div className="training-viz__controls">
          <button
            className={`btn ${isTraining ? 'btn--ghost' : 'btn--primary'}`}
            onClick={toggleTraining}
          >
            {isTraining ? '⏸ 일시정지' : '▶ 학습 시작'}
          </button>
          <button className="btn btn--ghost" onClick={resetTraining}>🔄 초기화</button>

          <div className="training-viz__metrics">
            <div className="metric">
              <span className="metric__label">Epoch</span>
              <span className="metric__value">{epoch}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Loss</span>
              <span className="metric__value metric__value--loss">{loss.toFixed(4)}</span>
            </div>
            <div className="metric">
              <span className="metric__label">Accuracy</span>
              <span className="metric__value metric__value--acc">{(accuracy * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="training-viz__main">
          <div className="training-viz__network card">
            <h3>Neural Network — Forward Pass 시각화</h3>
            <p className="training-viz__network-info">
              실제 LLM은 수십억 개의 노드로 구성됩니다. 아래는 Input → Embedding → Attention → FFN → LayerNorm → Output의 핵심 흐름을 6개 레이어로 압축한 표현입니다.
            </p>
            <canvas ref={canvasRef} className="training-viz__canvas" />
            <div className="training-viz__legend">
              <span className="legend__item"><span className="legend__dot" style={{background: '#4f8eff'}} /> 양의 가중치</span>
              <span className="legend__item"><span className="legend__dot" style={{background: '#f87171'}} /> 음의 가중치</span>
              <span className="legend__item"><span className="legend__dot" style={{background: '#a78bfa', opacity: 0.3}} /> 낮은 활성화</span>
              <span className="legend__item"><span className="legend__dot" style={{background: '#a78bfa'}} /> 높은 활성화</span>
            </div>
          </div>

          <div className="training-viz__charts">
            <div className="card training-viz__chart">
              <div className="training-viz__chart-header">
                <h4>Loss</h4>
                <span className="metric__value metric__value--loss">{loss.toFixed(4)}</span>
              </div>
              <canvas id="loss-chart" width="400" height="150" className="training-viz__chart-canvas" />
            </div>
            <div className="card training-viz__chart">
              <div className="training-viz__chart-header">
                <h4>Accuracy</h4>
                <span className="metric__value metric__value--acc">{(accuracy * 100).toFixed(1)}%</span>
              </div>
              <canvas id="acc-chart" width="400" height="150" className="training-viz__chart-canvas" />
            </div>

            <div className="card training-viz__insight">
              <h4>🤖 AI 분석 인사이트</h4>
              {epoch === 0 && <p>학습을 시작하면 실시간 분석 결과가 표시됩니다.</p>}
              {epoch > 0 && epoch <= 10 && (
                <p>초기 학습 단계입니다. 가중치가 빠르게 변화하며, Loss가 급격히 감소 중입니다. 이 단계에서는 Learning Rate가 가장 큰 영향을 미칩니다.</p>
              )}
              {epoch > 10 && epoch <= 30 && (
                <p>수렴 초입부. Loss 감소 속도가 둔화되고 있습니다. Attention 레이어의 가중치가 안정화되기 시작했으며, 과적합 모니터링이 필요한 시점.</p>
              )}
              {epoch > 30 && (
                <p>안정적 수렴 구간. 추가적인 성능 개선을 위해선 Learning Rate Scheduling이나 데이터 증강을 고려해 볼 시점입니다. 현재 Accuracy {(accuracy * 100).toFixed(1)}%.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
