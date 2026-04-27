import { motion } from 'framer-motion';
import './Portfolio.css';

const PORTFOLIO_DATA = {
  user: {
    name: '김서연',
    role: 'AI Researcher',
    avatar: '🧑‍💻',
    joinDate: '2025.09',
    totalExperiments: 47,
    totalModels: 8,
    problemsSolved: 23,
  },
  timeline: [
    {
      date: '2026.04.22',
      title: '한국어 감성분석 정확도 80% → 94.2% 달성',
      type: 'achievement',
      model: 'Llama 3.2 1B',
      steps: [
        { label: '초기 학습', accuracy: 80.1, detail: 'KoELECTRA base, epochs=10, batch=32' },
        { label: '데이터 클리닝', accuracy: 84.7, detail: '불용어 제거 대신 문맥 보존 전략으로 전환. 3,400개 노이즈 샘플 제거.' },
        { label: '하이퍼파라미터 조정', accuracy: 89.3, detail: 'lr: 5e-5→2e-5, warmup_ratio: 0.1, weight_decay: 0.01 적용.' },
        { label: '모델 변경', accuracy: 91.5, detail: 'Llama 3.2 1B로 전환. LoRA rank=16, alpha=32 설정.' },
        { label: '데이터 증강', accuracy: 94.2, detail: '역번역 증강(EN→KO) 8,000건 추가. 클래스 불균형 해소.' },
      ],
    },
    {
      date: '2026.04.15',
      title: 'RAG 파이프라인 정답률 68% → 82% 개선',
      type: 'achievement',
      model: 'Qwen2 7B',
      steps: [
        { label: '기본 RAG', accuracy: 68.0, detail: '고정 512토큰 청킹, BM25 검색.' },
        { label: '시맨틱 청킹 적용', accuracy: 76.4, detail: '문단 단위 시맨틱 분할. 오버랩 15%.' },
        { label: '임베딩 모델 교체', accuracy: 82.0, detail: 'E5-large-v2 → BGE-M3 교체. 한국어 성능 향상.' },
      ],
    },
    {
      date: '2026.04.08',
      title: 'Transformer Attention 시각화 프로젝트 완료',
      type: 'project',
      model: 'Custom Transformer',
      steps: [
        { label: 'Multi-Head Attention 구현', detail: 'Scaled Dot-Product Attention from scratch.' },
        { label: '한국어 SOV 패턴 분석', detail: 'Attention weight 시각화로 역방향 참조 패턴 발견.' },
      ],
    },
  ],
  skills: [
    { name: 'Fine-tuning', level: 92 },
    { name: 'Data Engineering', level: 85 },
    { name: 'Model Architecture', level: 78 },
    { name: 'Prompt Engineering', level: 88 },
    { name: 'MLOps / Deployment', level: 65 },
  ],
};

export default function Portfolio() {
  return (
    <div className="portfolio">
      <div className="container">
        <motion.div
          className="portfolio__header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="badge badge--purple">📋 Auto Portfolio</span>
          <h1>자동 생성 포트폴리오</h1>
          <p className="portfolio__desc">
            학습 과정에서 발생한 모든 실험, 오류 해결, 성능 개선 이력을 AI가 자동으로 분석하여 포트폴리오로 구성합니다.
            "무엇을 했는가"가 아닌 "어떻게 문제를 풀었는가"를 중심으로.
          </p>
        </motion.div>

        <div className="portfolio__layout">
          {/* Profile Card */}
          <aside className="portfolio__sidebar">
            <div className="card portfolio__profile">
              <div className="portfolio__avatar">{PORTFOLIO_DATA.user.avatar}</div>
              <h3>{PORTFOLIO_DATA.user.name}</h3>
              <p className="portfolio__role">{PORTFOLIO_DATA.user.role}</p>
              <p className="portfolio__joined">가입일: {PORTFOLIO_DATA.user.joinDate}</p>

              <div className="portfolio__stats-grid">
                <div className="portfolio__stat-box">
                  <span className="portfolio__stat-num">{PORTFOLIO_DATA.user.totalExperiments}</span>
                  <span className="portfolio__stat-label">실험 횟수</span>
                </div>
                <div className="portfolio__stat-box">
                  <span className="portfolio__stat-num">{PORTFOLIO_DATA.user.totalModels}</span>
                  <span className="portfolio__stat-label">사용 모델</span>
                </div>
                <div className="portfolio__stat-box">
                  <span className="portfolio__stat-num">{PORTFOLIO_DATA.user.problemsSolved}</span>
                  <span className="portfolio__stat-label">문제 해결</span>
                </div>
              </div>
            </div>

            <div className="card portfolio__skills">
              <h4>역량 분석</h4>
              {PORTFOLIO_DATA.skills.map((skill) => (
                <div key={skill.name} className="portfolio__skill">
                  <div className="portfolio__skill-header">
                    <span>{skill.name}</span>
                    <span className="portfolio__skill-level">{skill.level}%</span>
                  </div>
                  <div className="portfolio__skill-bar">
                    <motion.div
                      className="portfolio__skill-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${skill.level}%` }}
                      transition={{ delay: 0.5, duration: 1, ease: [0.34, 1.56, 0.64, 1] }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button className="btn btn--primary" style={{ width: '100%' }}>
              📤 포트폴리오 PDF 내보내기
            </button>
            <button className="btn btn--ghost" style={{ width: '100%' }}>
              🔗 채용 플랫폼 연동
            </button>
          </aside>

          {/* Timeline */}
          <div className="portfolio__timeline">
            <h3>문제 해결 타임라인</h3>
            <p className="portfolio__timeline-subtitle">AI가 실험 로그에서 자동 추출한 성장 기록</p>

            {PORTFOLIO_DATA.timeline.map((entry, i) => (
              <motion.div
                key={i}
                className="card portfolio__entry"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
              >
                <div className="portfolio__entry-header">
                  <span className={`badge ${entry.type === 'achievement' ? 'badge--green' : 'badge--purple'}`}>
                    {entry.type === 'achievement' ? '🎯 성과' : '📁 프로젝트'}
                  </span>
                  <span className="portfolio__entry-date">{entry.date}</span>
                </div>
                <h4>{entry.title}</h4>
                <span className="badge">{entry.model}</span>

                <div className="portfolio__steps">
                  {entry.steps.map((step, si) => (
                    <div key={si} className="portfolio__step">
                      <div className="portfolio__step-dot" />
                      <div className="portfolio__step-content">
                        <div className="portfolio__step-header">
                          <strong>{step.label}</strong>
                          {step.accuracy && (
                            <span className={`portfolio__step-acc ${si === entry.steps.length - 1 ? 'portfolio__step-acc--final' : ''}`}>
                              {step.accuracy}%
                            </span>
                          )}
                        </div>
                        <p>{step.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
