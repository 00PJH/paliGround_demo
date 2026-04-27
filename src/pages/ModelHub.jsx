import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { models, gpuOptions } from '../data/models';
import './ModelHub.css';

export default function ModelHub() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModel, setSelectedModel] = useState(null);
  const [setupPhase, setSetupPhase] = useState(null); // null, 'selecting-gpu', 'installing', 'ready'
  const [selectedGpu, setSelectedGpu] = useState(null);
  const [installProgress, setInstallProgress] = useState([]);

  const filteredModels = models.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.org.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleModelSelect = (model) => {
    setSelectedModel(model);
    setSetupPhase('selecting-gpu');
    setInstallProgress([]);
  };

  const handleGpuSelect = (gpu) => {
    setSelectedGpu(gpu);
    setSetupPhase('installing');

    // Simulate installation steps
    const steps = [
      { text: `GPU ${gpu.name} (${gpu.vram}) 할당 중...`, delay: 400 },
      { text: `CUDA ${selectedModel.config.cuda} 환경 확인 완료`, delay: 900 },
      { text: `PyTorch ${selectedModel.config.pytorch}+cu${selectedModel.config.cuda.replace('.', '')} 설치 중...`, delay: 1800 },
      { text: `transformers==${selectedModel.config.transformers} 설치 중...`, delay: 2600 },
      ...selectedModel.config.extras.map((pkg, i) => ({
        text: `${pkg} 설치 중...`,
        delay: 3200 + i * 500
      })),
      { text: `${selectedModel.name} 모델 체크포인트 다운로드 중... (${selectedModel.config.vram})`, delay: 3200 + selectedModel.config.extras.length * 500 + 400 },
      { text: '✅ 환경 세팅 완료! Web IDE로 이동할 수 있습니다.', delay: 3200 + selectedModel.config.extras.length * 500 + 1500, isSuccess: true },
    ];

    steps.forEach((step) => {
      setTimeout(() => {
        setInstallProgress(prev => [...prev, step]);
        if (step.isSuccess) setSetupPhase('ready');
      }, step.delay);
    });
  };

  const closeModal = () => {
    setSelectedModel(null);
    setSetupPhase(null);
    setSelectedGpu(null);
    setInstallProgress([]);
  };

  return (
    <div className="model-hub">
      <div className="container">
        <div className="model-hub__header">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="badge">🧠 Model Hub</span>
            <h1>AI 모델 허브</h1>
            <p className="model-hub__desc">
              모델을 고르면 끝. PyTorch, CUDA, 필수 라이브러리가 GPU에 맞춰 자동으로 세팅됩니다.
              복잡한 버전 충돌은 저희가 해결했으니, 실험에만 집중하세요.
            </p>
          </motion.div>

          <div className="model-hub__search">
            <span className="model-hub__search-icon">🔍</span>
            <input
              type="text"
              placeholder="모델명, 조직, 태그로 검색... (예: Llama, Code Generation)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="model-hub__search-input"
            />
          </div>

          <div className="model-hub__gpu-badges">
            {gpuOptions.map(gpu => (
              <div key={gpu.id} className="model-hub__gpu-badge">
                <span>{gpu.icon} {gpu.name}</span>
                <span className="model-hub__gpu-badge-detail">{gpu.vram} · {gpu.price} · {gpu.available}대 가용</span>
              </div>
            ))}
          </div>
        </div>

        <div className="model-hub__grid">
          {filteredModels.map((model, i) => (
            <motion.div
              key={model.id}
              className="model-card card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              onClick={() => handleModelSelect(model)}
            >
              {model.trending && <div className="model-card__trending">📈 Trending</div>}
              <div className="model-card__org">{model.org}</div>
              <h3 className="model-card__name">{model.name}</h3>
              <p className="model-card__desc">{model.description}</p>
              <div className="model-card__tags">
                {model.tags.map(tag => <span key={tag} className="badge">{tag}</span>)}
              </div>
              <div className="model-card__meta">
                <span>📦 {model.params}</span>
                <span>⬇️ {model.downloads}</span>
                <span>❤️ {model.likes.toLocaleString()}</span>
              </div>
              <div className="model-card__footer">
                <span className="model-card__license">{model.license}</span>
                <span className="model-card__updated">{model.updated}</span>
              </div>
              <button className="btn btn--primary btn--sm model-card__btn">
                ⚡ 원클릭 세팅
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Setup Modal */}
      <AnimatePresence>
        {selectedModel && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <motion.div
              className="modal card"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="modal__close" onClick={closeModal}>✕</button>

              <div className="modal__header">
                <h2>{selectedModel.name}</h2>
                <span className="modal__org">{selectedModel.org}</span>
              </div>

              {setupPhase === 'selecting-gpu' && (
                <div className="modal__gpu-select">
                  <h3>GPU 선택</h3>
                  <p className="modal__gpu-rec">
                    이 모델은 <strong>{selectedModel.config.vram}</strong> VRAM이 필요합니다.
                    권장: <strong>{selectedModel.config.gpu_min}</strong>
                  </p>
                  <div className="modal__gpu-options">
                    {gpuOptions.map(gpu => (
                      <button
                        key={gpu.id}
                        className="modal__gpu-option card"
                        onClick={() => handleGpuSelect(gpu)}
                      >
                        <span className="modal__gpu-icon">{gpu.icon}</span>
                        <div>
                          <strong>{gpu.name}</strong>
                          <span>{gpu.vram} · {gpu.price}</span>
                          <span className="modal__gpu-available">{gpu.available}대 즉시 사용 가능</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(setupPhase === 'installing' || setupPhase === 'ready') && (
                <div className="modal__install">
                  <div className="modal__install-header">
                    <h3>환경 세팅 {setupPhase === 'ready' ? '완료' : '중...'}</h3>
                    {selectedGpu && (
                      <span className="badge badge--green">{selectedGpu.icon} {selectedGpu.name}</span>
                    )}
                  </div>
                  <div className="modal__install-log">
                    {installProgress.map((step, i) => (
                      <motion.div
                        key={i}
                        className={`modal__install-step ${step.isSuccess ? 'modal__install-step--success' : ''}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <span className="modal__install-icon">{step.isSuccess ? '✅' : '⏳'}</span>
                        <span>{step.text}</span>
                      </motion.div>
                    ))}
                    {setupPhase === 'installing' && (
                      <div className="modal__install-spinner">
                        <div className="spinner" />
                      </div>
                    )}
                  </div>
                  {setupPhase === 'ready' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="modal__install-actions"
                    >
                      <button className="btn btn--primary btn--lg" style={{ width: '100%' }}>
                        🚀 Web IDE 열기
                      </button>
                    </motion.div>
                  )}
                </div>
              )}

              <div className="modal__config">
                <h4>환경 구성 상세</h4>
                <div className="modal__config-grid">
                  <div className="modal__config-item">
                    <span className="modal__config-label">PyTorch</span>
                    <span className="modal__config-value">{selectedModel.config.pytorch}</span>
                  </div>
                  <div className="modal__config-item">
                    <span className="modal__config-label">CUDA</span>
                    <span className="modal__config-value">{selectedModel.config.cuda}</span>
                  </div>
                  <div className="modal__config-item">
                    <span className="modal__config-label">Transformers</span>
                    <span className="modal__config-value">{selectedModel.config.transformers}</span>
                  </div>
                  <div className="modal__config-item">
                    <span className="modal__config-label">VRAM</span>
                    <span className="modal__config-value">{selectedModel.config.vram}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
