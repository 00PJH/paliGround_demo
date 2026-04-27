import { motion } from 'framer-motion';
import './Competition.css';

const LEADERBOARD = [
  { rank: 1, team: 'NeuralKraft', score: 48.72, model: 'Qwen2 7B + LoRA', submissions: 34, delta: '+0.31', medal: '🥇' },
  { rank: 2, team: 'SeoulAI Lab', score: 48.41, model: 'Llama 3.2 1B + Full FT', submissions: 28, delta: '+0.12', medal: '🥈' },
  { rank: 3, team: '경북대 NLP', score: 47.89, model: 'Mistral 7B + QLoRA', submissions: 41, delta: '-0.05', medal: '🥉' },
  { rank: 4, team: 'DataDriven', score: 47.55, model: 'Phi-3 Mini', submissions: 19, delta: '+0.22' },
  { rank: 5, team: 'KoGen Squad', score: 47.21, model: 'Gemma 4 E2B', submissions: 23, delta: '+0.08' },
  { rank: 6, team: 'AI Fellowship', score: 46.93, model: 'DeepSeek Coder V2', submissions: 15, delta: '-0.11' },
  { rank: 7, team: 'KAIST MLOps', score: 46.78, model: 'Qwen2 7B', submissions: 31, delta: '+0.05' },
  { rank: 8, team: 'GDG Korea AI', score: 46.52, model: 'Llama 3.2 1B', submissions: 12, delta: '+0.44' },
];

const COMPETITIONS = [
  {
    id: 1,
    title: '제2회 plAI-ground LLM 경진대회: 한국어 요약',
    status: 'active',
    prize: '500만원',
    teams: 142,
    daysLeft: 12,
    gpu: 'A5000 (24GB) 무료 제공',
    metric: 'ROUGE-L',
    desc: '뉴스 기사를 3문장 이내로 요약하는 태스크. plAI-ground GPU 환경에서만 학습 및 제출 가능.',
  },
  {
    id: 2,
    title: '한국어 코드 생성 챌린지',
    status: 'upcoming',
    prize: '300만원',
    teams: 0,
    daysLeft: 30,
    gpu: 'A6000 (48GB) 무료 제공',
    metric: 'pass@10',
    desc: '한국어 자연어 명세서를 파이썬 코드로 변환하는 능력을 평가합니다.',
  },
  {
    id: 3,
    title: '제1회 plAI-ground 경진대회: 감성분석',
    status: 'ended',
    prize: '200만원',
    teams: 87,
    winner: 'NeuralKraft',
    metric: 'F1 Score',
    desc: '한국어 상품 리뷰 감성 분류. 총 87개 팀 참가.',
  },
];

export default function Competition() {
  return (
    <div className="competition">
      <div className="container">
        <motion.div
          className="competition__header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="badge badge--yellow">🏆 Competition</span>
          <h1>LLM 경진대회</h1>
          <p className="competition__desc">
            플랫폼의 GPU를 무료로 사용해 모델 성능을 겨루세요. 실력이 곧 포트폴리오가 되고, 포트폴리오가 커리어로 연결됩니다.
          </p>
        </motion.div>

        {/* Competition Cards */}
        <div className="competition__cards">
          {COMPETITIONS.map((comp, i) => (
            <motion.div
              key={comp.id}
              className={`card competition__card competition__card--${comp.status}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="competition__card-header">
                <span className={`badge ${comp.status === 'active' ? 'badge--green' : comp.status === 'upcoming' ? 'badge--yellow' : ''}`}>
                  {comp.status === 'active' ? '🔴 진행 중' : comp.status === 'upcoming' ? '⏰ 예정' : '✅ 종료'}
                </span>
                {comp.prize && <span className="competition__prize">💰 {comp.prize}</span>}
              </div>
              <h3>{comp.title}</h3>
              <p className="competition__card-desc">{comp.desc}</p>
              <div className="competition__card-meta">
                {comp.teams > 0 && <span>👥 {comp.teams}팀</span>}
                {comp.daysLeft && <span>⏳ D-{comp.daysLeft}</span>}
                {comp.gpu && <span>⚡ {comp.gpu}</span>}
                <span>📊 {comp.metric}</span>
                {comp.winner && <span>🏆 우승: {comp.winner}</span>}
              </div>
              {comp.status === 'active' && (
                <button className="btn btn--primary" style={{ width: '100%' }}>참가 신청</button>
              )}
              {comp.status === 'upcoming' && (
                <button className="btn btn--ghost" style={{ width: '100%' }}>알림 받기</button>
              )}
            </motion.div>
          ))}
        </div>

        {/* Leaderboard */}
        <div className="competition__leaderboard">
          <h2>📊 리더보드 — 한국어 요약</h2>
          <p className="competition__lb-subtitle">실시간 순위. ROUGE-L 기준. 마지막 업데이트: 2시간 전</p>

          <div className="card leaderboard__table-wrap">
            <table className="leaderboard__table">
              <thead>
                <tr>
                  <th>순위</th>
                  <th>팀명</th>
                  <th>모델</th>
                  <th>ROUGE-L</th>
                  <th>변동</th>
                  <th>제출</th>
                </tr>
              </thead>
              <tbody>
                {LEADERBOARD.map((entry, i) => (
                  <motion.tr
                    key={entry.rank}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={entry.rank <= 3 ? 'leaderboard__row--top' : ''}
                  >
                    <td className="leaderboard__rank">
                      {entry.medal || entry.rank}
                    </td>
                    <td className="leaderboard__team">{entry.team}</td>
                    <td className="leaderboard__model">
                      <span className="badge badge--purple">{entry.model}</span>
                    </td>
                    <td className="leaderboard__score">{entry.score}</td>
                    <td className={`leaderboard__delta ${entry.delta.startsWith('+') ? 'leaderboard__delta--up' : 'leaderboard__delta--down'}`}>
                      {entry.delta}
                    </td>
                    <td className="leaderboard__submissions">{entry.submissions}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
