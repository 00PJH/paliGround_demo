import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { models, gpuOptions } from '../data/models';
import './WebIDE.css';

const MODEL_CODES = {
  'gemma-4-e2b': `import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

# plAI-ground: Gemma 4 E2B 추론 실습
model_name = "google/gemma-4-e2b"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(
    model_name,
    torch_dtype=torch.bfloat16,
    device_map="auto"  # A5000 GPU 자동 할당
)

prompt = "인공지능의 미래는"
inputs = tokenizer(prompt, return_tensors="pt").to("cuda")

with torch.no_grad():
    outputs = model.generate(
        **inputs,
        max_new_tokens=128,
        temperature=0.7,
        top_p=0.9,
        do_sample=True
    )

result = tokenizer.decode(outputs[0], skip_special_tokens=True)
print(result)`,
  'llama-3.2-1b': `import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

# plAI-ground: Llama 3.2 1B 실습
model_name = "meta-llama/Llama-3.2-1B-Instruct"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(
    model_name,
    torch_dtype=torch.bfloat16,
    device_map="auto"
)

messages = [
    {"role": "system", "content": "한국어로 답변하는 도움이 되는 AI입니다."},
    {"role": "user", "content": "딥러닝에서 과적합을 방지하는 방법 3가지를 알려줘."}
]

inputs = tokenizer.apply_chat_template(messages, return_tensors="pt").to("cuda")
outputs = model.generate(inputs, max_new_tokens=256, temperature=0.7)
print(tokenizer.decode(outputs[0], skip_special_tokens=True))`,
  'default': `import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

# 모델을 선택하면 자동으로 코드가 생성됩니다.
# 왼쪽 패널에서 원하는 모델을 클릭하세요.

model_name = "선택된 모델 없음"
print("모델을 먼저 선택해주세요!")`,
};

const TERMINAL_OUTPUTS = {
  'gemma-4-e2b': [
    { text: '$ python inference.py', type: 'command' },
    { text: '✓ CUDA 12.4 detected on A5000', type: 'info' },
    { text: '✓ PyTorch 2.4.0+cu124 loaded', type: 'info' },
    { text: 'Loading google/gemma-4-e2b...', type: 'info' },
    { text: 'Model loaded on cuda:0 (NVIDIA A5000, 24GB)', type: 'info' },
    { text: 'VRAM usage: 11.4GB / 24GB', type: 'info' },
    { text: 'Generating...', type: 'info' },
    { text: '', type: 'blank' },
    { text: '인공지능의 미래는 인간과의 협업에 달려 있습니다. 단순히 인간의', type: 'output' },
    { text: '능력을 대체하는 것이 아니라, 인간이 풀지 못했던 문제를 함께', type: 'output' },
    { text: '해결해 나가는 방향으로 발전할 것입니다.', type: 'output' },
    { text: '', type: 'blank' },
    { text: '✅ Generation complete. (2.34s, 47 tokens/s)', type: 'success' },
  ],
  'llama-3.2-1b': [
    { text: '$ python inference.py', type: 'command' },
    { text: '✓ CUDA 12.1 detected on A5000', type: 'info' },
    { text: '✓ PyTorch 2.4.0+cu121 loaded', type: 'info' },
    { text: 'Loading meta-llama/Llama-3.2-1B-Instruct...', type: 'info' },
    { text: 'Model loaded on cuda:0 (NVIDIA A5000, 24GB)', type: 'info' },
    { text: 'VRAM usage: 3.8GB / 24GB', type: 'info' },
    { text: 'Generating...', type: 'info' },
    { text: '', type: 'blank' },
    { text: '딥러닝에서 과적합을 방지하는 대표적인 방법 3가지:', type: 'output' },
    { text: '1. Dropout: 학습 중 뉴런을 랜덤하게 비활성화', type: 'output' },
    { text: '2. Data Augmentation: 학습 데이터를 변형하여 다양성 확보', type: 'output' },
    { text: '3. Early Stopping: 검증 손실이 상승하면 학습 조기 종료', type: 'output' },
    { text: '', type: 'blank' },
    { text: '✅ Generation complete. (1.12s, 89 tokens/s)', type: 'success' },
  ],
};

const FILE_TREE = [
  { name: 'workspace/', type: 'folder', open: true },
  { name: '  inference.py', type: 'file', active: true },
  { name: '  train.py', type: 'file' },
  { name: '  config.yaml', type: 'file' },
  { name: '  data/', type: 'folder' },
  { name: '    dataset.json', type: 'file' },
  { name: '  models/', type: 'folder' },
  { name: '    checkpoint/', type: 'folder' },
  { name: '  requirements.txt', type: 'file' },
];

export default function WebIDE() {
  const [terminalLines, setTerminalLines] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState('inference.py');
  const [gpuUsage, setGpuUsage] = useState(0);
  const [selectedModel, setSelectedModel] = useState(null);
  const [selectedGpu, setSelectedGpu] = useState(gpuOptions[0]);
  const [setupDone, setSetupDone] = useState(false);
  const [setupLog, setSetupLog] = useState([]);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [modelSearch, setModelSearch] = useState('');
  const [showModelPanel, setShowModelPanel] = useState(true);

  const currentCode = selectedModel
    ? (MODEL_CODES[selectedModel.id] || MODEL_CODES['default'])
    : MODEL_CODES['default'];

  const filteredModels = models.filter(m =>
    m.name.toLowerCase().includes(modelSearch.toLowerCase()) ||
    m.org.toLowerCase().includes(modelSearch.toLowerCase()) ||
    m.tags.some(t => t.toLowerCase().includes(modelSearch.toLowerCase()))
  );

  const handleModelSelect = (model) => {
    setSelectedModel(model);
    setSetupDone(false);
    setSetupLog([]);
    setTerminalLines([]);
    setGpuUsage(0);
    setIsSettingUp(true);

    const steps = [
      { text: `⚡ ${selectedGpu.name} (${selectedGpu.vram}) 할당 중...`, delay: 300 },
      { text: `✓ CUDA ${model.config.cuda} 감지`, delay: 700 },
      { text: `✓ PyTorch ${model.config.pytorch}+cu${model.config.cuda.replace('.', '')} 설치 완료`, delay: 1400 },
      { text: `✓ transformers==${model.config.transformers}`, delay: 1900 },
      ...model.config.extras.map((pkg, i) => ({
        text: `✓ ${pkg}`,
        delay: 2200 + i * 300
      })),
      { text: `✓ ${model.name} 환경 세팅 완료! (${model.config.vram} VRAM)`, delay: 2200 + model.config.extras.length * 300 + 500, done: true },
    ];

    setSetupLog([]);
    steps.forEach(step => {
      setTimeout(() => {
        setSetupLog(prev => [...prev, step.text]);
        if (step.done) {
          setSetupDone(true);
          setIsSettingUp(false);
        }
      }, step.delay);
    });
  };

  const runCode = () => {
    if (!selectedModel) return;
    setIsRunning(true);
    setTerminalLines([]);
    setGpuUsage(0);

    const output = TERMINAL_OUTPUTS[selectedModel.id] || TERMINAL_OUTPUTS['gemma-4-e2b'];
    output.forEach((line, i) => {
      setTimeout(() => {
        setTerminalLines(prev => [...prev, line]);
        if (i >= 3 && i <= 6) setGpuUsage(prev => Math.min(48, prev + 10));
        if (i === output.length - 1) setIsRunning(false);
      }, i * 350);
    });
  };

  return (
    <div className="web-ide">
      <div className="container">
        <motion.div
          className="web-ide__header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="badge badge--green">⌨️ Cloud GPU IDE</span>
          <h1>Web IDE</h1>
          <p className="web-ide__desc">
            모델을 고르면 환경이 세팅됩니다. 코드 작성하고 바로 실행하세요.
          </p>
        </motion.div>

        <div className="ide-layout">
          {/* Model Selection Panel */}
          <AnimatePresence>
            {showModelPanel && (
              <motion.aside
                className="ide-model-panel"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 280, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="model-panel__header">
                  <h3>🧠 모델 선택</h3>
                  <button className="model-panel__close" onClick={() => setShowModelPanel(false)}>✕</button>
                </div>

                <div className="model-panel__search">
                  <input
                    type="text"
                    placeholder="모델 검색..."
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                  />
                </div>

                <div className="model-panel__gpu">
                  <span className="model-panel__gpu-label">GPU</span>
                  <div className="model-panel__gpu-options">
                    {gpuOptions.map(gpu => (
                      <button
                        key={gpu.id}
                        className={`model-panel__gpu-btn ${selectedGpu.id === gpu.id ? 'model-panel__gpu-btn--active' : ''}`}
                        onClick={() => setSelectedGpu(gpu)}
                      >
                        {gpu.icon} {gpu.name.replace('NVIDIA ', '')}
                        <span className="model-panel__gpu-vram">{gpu.vram}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="model-panel__list">
                  {filteredModels.map(model => (
                    <button
                      key={model.id}
                      className={`model-panel__item ${selectedModel?.id === model.id ? 'model-panel__item--active' : ''}`}
                      onClick={() => handleModelSelect(model)}
                    >
                      <div className="model-panel__item-header">
                        <strong>{model.name}</strong>
                        {model.trending && <span className="model-panel__trending">📈</span>}
                      </div>
                      <span className="model-panel__item-org">{model.org}</span>
                      <div className="model-panel__item-meta">
                        <span>📦 {model.params}</span>
                        <span>💾 {model.config.vram}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Setup Log */}
                {setupLog.length > 0 && (
                  <div className="model-panel__setup">
                    <div className="model-panel__setup-header">
                      {isSettingUp ? '⏳ 환경 세팅 중...' : '✅ 세팅 완료'}
                    </div>
                    <div className="model-panel__setup-log">
                      {setupLog.map((line, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -5 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="model-panel__setup-line"
                        >
                          {line}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.aside>
            )}
          </AnimatePresence>

          {/* IDE Area */}
          <div className="ide-container">
            {/* Toolbar */}
            <div className="ide__toolbar">
              <div className="ide__toolbar-left">
                {!showModelPanel && (
                  <button className="btn btn--ghost btn--sm" onClick={() => setShowModelPanel(true)}>
                    🧠 모델
                  </button>
                )}
                <button
                  className={`btn btn--primary btn--sm ${(isRunning || !setupDone) ? 'btn--disabled' : ''}`}
                  onClick={runCode}
                  disabled={isRunning || !setupDone}
                >
                  {isRunning ? '⏳ 실행 중...' : !setupDone ? '모델을 선택하세요' : '▶ 실행'}
                </button>
                <button className="btn btn--ghost btn--sm">💾 저장</button>
              </div>
              <div className="ide__toolbar-right">
                {selectedModel && (
                  <div className="ide__model-badge">
                    <span className="badge badge--purple">🧠 {selectedModel.name}</span>
                  </div>
                )}
                <div className="ide__gpu-status">
                  <span className="ide__gpu-dot" />
                  <span>{selectedGpu.name.replace('NVIDIA ', '')} · {selectedGpu.vram} · CUDA {selectedModel?.config.cuda || '—'}</span>
                </div>
                <div className="ide__gpu-usage">
                  <span>VRAM</span>
                  <div className="ide__gpu-bar">
                    <motion.div
                      className="ide__gpu-fill"
                      animate={{ width: `${gpuUsage}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <span className="ide__gpu-pct">{gpuUsage}%</span>
                </div>
              </div>
            </div>

            <div className="ide__main">
              {/* File Explorer */}
              <div className="ide__explorer">
                <div className="ide__explorer-header">EXPLORER</div>
                {FILE_TREE.map((item, i) => (
                  <div
                    key={i}
                    className={`ide__file ${item.active ? 'ide__file--active' : ''} ${item.type === 'folder' ? 'ide__file--folder' : ''}`}
                  >
                    <span className="ide__file-icon">
                      {item.type === 'folder' ? (item.open ? '📂' : '📁') : '📄'}
                    </span>
                    <span>{item.name.trim()}</span>
                  </div>
                ))}
              </div>

              {/* Editor */}
              <div className="ide__editor">
                <div className="ide__tabs">
                  <div className="ide__tab ide__tab--active">
                    📄 {activeTab}
                    <span className="ide__tab-close">×</span>
                  </div>
                </div>
                <div className="ide__code">
                  <div className="ide__line-numbers">
                    {currentCode.split('\n').map((_, i) => (
                      <span key={i}>{i + 1}</span>
                    ))}
                  </div>
                  <pre className="ide__code-content">
                    <code>{currentCode}</code>
                  </pre>
                </div>
              </div>

              {/* Terminal */}
              <div className="ide__terminal">
                <div className="ide__terminal-header">
                  <span>TERMINAL</span>
                  <div className="ide__terminal-tabs">
                    <span className="ide__terminal-tab ide__terminal-tab--active">Output</span>
                    <span className="ide__terminal-tab">Problems</span>
                  </div>
                </div>
                <div className="ide__terminal-body">
                  {terminalLines.length === 0 && (
                    <div className="ide__terminal-placeholder">
                      {setupDone
                        ? '▶ 실행 버튼을 눌러 코드를 실행하세요.'
                        : '🧠 왼쪽 패널에서 모델을 선택하면 환경이 자동으로 세팅됩니다.'}
                    </div>
                  )}
                  {terminalLines.map((line, i) => (
                    <motion.div
                      key={i}
                      className={`ide__terminal-line ide__terminal-line--${line.type}`}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      {line.text}
                    </motion.div>
                  ))}
                  {isRunning && <span className="ide__terminal-cursor">|</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
