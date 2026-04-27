import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { papers } from '../data/papers';
import './PaperViz.css';

/* ── Transformer Interactive Demo ── */
function TransformerDemo() {
  const [tokens, setTokens] = useState(['나는', '오늘', 'AI를', '공부한다']);
  const [editingToken, setEditingToken] = useState(null);
  const [tempToken, setTempToken] = useState('');
  const [dk, setDk] = useState(4);
  const [hoveredRow, setHoveredRow] = useState(null);

  // 각 토큰에 대한 Q, K 벡터 (사용자가 슬라이더로 조정 가능)
  const [qVectors, setQVectors] = useState([
    [0.9, 0.1, 0.3, 0.2],
    [0.1, 0.8, 0.2, 0.4],
    [0.3, 0.2, 0.9, 0.5],
    [0.7, 0.3, 0.4, 0.6],
  ]);

  const [kVectors, setKVectors] = useState([
    [0.8, 0.2, 0.4, 0.1],
    [0.2, 0.9, 0.1, 0.3],
    [0.4, 0.1, 0.8, 0.6],
    [0.5, 0.4, 0.5, 0.7],
  ]);

  // QK^T 계산
  const rawScores = useMemo(() => {
    return qVectors.map(q =>
      kVectors.map(k =>
        q.reduce((sum, qi, idx) => sum + qi * k[idx], 0)
      )
    );
  }, [qVectors, kVectors]);

  // Scaled scores
  const scaledScores = useMemo(() => {
    const scale = Math.sqrt(dk);
    return rawScores.map(row => row.map(s => s / scale));
  }, [rawScores, dk]);

  // Softmax
  const attentionWeights = useMemo(() => {
    return scaledScores.map(row => {
      const maxVal = Math.max(...row);
      const exps = row.map(s => Math.exp(s - maxVal));
      const sumExp = exps.reduce((a, b) => a + b, 0);
      return exps.map(e => e / sumExp);
    });
  }, [scaledScores]);

  const updateQ = (row, col, val) => {
    const nq = qVectors.map(r => [...r]);
    nq[row][col] = parseFloat(val) || 0;
    setQVectors(nq);
  };

  const updateK = (row, col, val) => {
    const nk = kVectors.map(r => [...r]);
    nk[row][col] = parseFloat(val) || 0;
    setKVectors(nk);
  };

  const startEditToken = (i) => {
    setEditingToken(i);
    setTempToken(tokens[i]);
  };

  const finishEditToken = (i) => {
    if (tempToken.trim()) {
      const nt = [...tokens];
      nt[i] = tempToken.trim();
      setTokens(nt);
    }
    setEditingToken(null);
  };

  return (
    <div className="demo">
      {/* Step 1: 입력 문장 */}
      <div className="demo__section">
        <h3>Step 1. 입력 문장을 토큰으로 쪼개기</h3>
        <p className="demo__help">각 토큰을 클릭하면 수정할 수 있어요. "나는"을 "고양이가"로 바꿔 보세요.</p>
        <div className="demo__tokens">
          {tokens.map((t, i) => (
            <div key={i} className="demo__token-wrap">
              {editingToken === i ? (
                <input
                  className="demo__token-input"
                  value={tempToken}
                  onChange={(e) => setTempToken(e.target.value)}
                  onBlur={() => finishEditToken(i)}
                  onKeyDown={(e) => e.key === 'Enter' && finishEditToken(i)}
                  autoFocus
                />
              ) : (
                <button className="demo__token" onClick={() => startEditToken(i)}>
                  {t}
                  <span className="demo__token-idx">token[{i}]</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step 2: Q, K 벡터 */}
      <div className="demo__section">
        <h3>Step 2. Query(Q)와 Key(K) 벡터 만들기</h3>
        <p className="demo__help">
          각 토큰이 숫자 벡터로 변환됩니다. <strong>슬라이더를 움직여</strong> Q/K 값을 바꾸면 아래 Attention이 실시간으로 변합니다.
        </p>
        <div className="demo__vectors">
          <div className="demo__vector-group">
            <h4>Q (Query) — "내가 찾고 싶은 정보"</h4>
            {tokens.map((t, ri) => (
              <div key={ri} className="demo__vector-row">
                <span className="demo__vector-label">{t}</span>
                {qVectors[ri].map((v, ci) => (
                  <input
                    key={ci}
                    type="range"
                    min="0" max="1" step="0.1"
                    value={v}
                    onChange={(e) => updateQ(ri, ci, e.target.value)}
                    className="demo__slider"
                    title={`Q[${ri}][${ci}] = ${v}`}
                  />
                ))}
                <span className="demo__vector-vals">[{qVectors[ri].map(v => v.toFixed(1)).join(', ')}]</span>
              </div>
            ))}
          </div>
          <div className="demo__vector-group">
            <h4>K (Key) — "내가 가진 정보의 라벨"</h4>
            {tokens.map((t, ri) => (
              <div key={ri} className="demo__vector-row">
                <span className="demo__vector-label">{t}</span>
                {kVectors[ri].map((v, ci) => (
                  <input
                    key={ci}
                    type="range"
                    min="0" max="1" step="0.1"
                    value={v}
                    onChange={(e) => updateK(ri, ci, e.target.value)}
                    className="demo__slider"
                    title={`K[${ri}][${ci}] = ${v}`}
                  />
                ))}
                <span className="demo__vector-vals">[{kVectors[ri].map(v => v.toFixed(1)).join(', ')}]</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step 3: 계산 과정 */}
      <div className="demo__section">
        <h3>Step 3. Attention Score 계산</h3>
        <p className="demo__help">
          Q와 K의 내적(dot product)을 구한 뒤, √d_k로 나눠서 스케일링합니다.
        </p>
        <div className="demo__scale-control">
          <label>d_k (벡터 차원):</label>
          <input type="range" min="1" max="16" value={dk} onChange={(e) => setDk(Number(e.target.value))} />
          <span className="demo__scale-val">{dk} → √{dk} = {Math.sqrt(dk).toFixed(2)}</span>
        </div>

        <div className="demo__matrices">
          <div className="demo__matrix">
            <h4>QK<sup>T</sup> (유사도)</h4>
            <table>
              <thead><tr><th></th>{tokens.map((t, i) => <th key={i}>{t}</th>)}</tr></thead>
              <tbody>
                {tokens.map((t, ri) => (
                  <tr key={ri}>
                    <td className="demo__matrix-label">{t}</td>
                    {rawScores[ri].map((s, ci) => (
                      <td key={ci} className="demo__matrix-cell">{s.toFixed(2)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="demo__arrow">÷ √{dk}</div>
          <div className="demo__matrix">
            <h4>Scaled (÷ √d_k)</h4>
            <table>
              <thead><tr><th></th>{tokens.map((t, i) => <th key={i}>{t}</th>)}</tr></thead>
              <tbody>
                {tokens.map((t, ri) => (
                  <tr key={ri}>
                    <td className="demo__matrix-label">{t}</td>
                    {scaledScores[ri].map((s, ci) => (
                      <td key={ci} className="demo__matrix-cell">{s.toFixed(2)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="demo__arrow">softmax →</div>
          <div className="demo__matrix demo__matrix--highlight">
            <h4>Attention 가중치 ✨</h4>
            <table>
              <thead><tr><th></th>{tokens.map((t, i) => <th key={i}>{t}</th>)}</tr></thead>
              <tbody>
                {tokens.map((t, ri) => (
                  <tr key={ri}
                    onMouseEnter={() => setHoveredRow(ri)}
                    onMouseLeave={() => setHoveredRow(null)}
                    className={hoveredRow === ri ? 'demo__row--active' : ''}
                  >
                    <td className="demo__matrix-label">{t}</td>
                    {attentionWeights[ri].map((w, ci) => (
                      <td key={ci}
                        className="demo__matrix-cell"
                        style={{
                          background: `rgba(167, 139, 250, ${w})`,
                          color: w > 0.3 ? '#fff' : 'var(--text-secondary)',
                          fontWeight: w > 0.3 ? 700 : 400,
                        }}
                      >
                        {w.toFixed(3)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {hoveredRow !== null && (
          <motion.div className="demo__insight" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            💡 "<strong>{tokens[hoveredRow]}</strong>"이(가) 가장 주목하는 단어:
            <strong> {tokens[attentionWeights[hoveredRow].indexOf(Math.max(...attentionWeights[hoveredRow]))]}</strong>
            {' '}({(Math.max(...attentionWeights[hoveredRow]) * 100).toFixed(1)}%)
            — {hoveredRow === attentionWeights[hoveredRow].indexOf(Math.max(...attentionWeights[hoveredRow]))
              ? '자기 자신에게 가장 높은 가중치 → 이 토큰의 의미가 독립적'
              : '다른 토큰을 참조 → 문맥 의존적 의미'}
          </motion.div>
        )}
      </div>

      <div className="demo__section">
        <h3>핵심 수식</h3>
        <div className="demo__formula-box">
          <code>Attention(Q, K, V) = softmax( Q × K<sup>T</sup> / √d_k ) × V</code>
          <p>Q = 내가 찾고 싶은 것 | K = 각 단어가 가진 라벨 | V = 실제 정보<br/>
          유사도를 구하고(QK<sup>T</sup>), 크기를 안정시키고(÷√d_k), 확률로 바꾸고(softmax), 정보를 합산(×V)</p>
        </div>
      </div>
    </div>
  );
}

/* ── Zero-Shot Learning Interactive Demo ── */
function ZSLDemo() {
  const allAttributes = ['줄무늬', '점박이', '네발', '두발', '날개', '수중', '대형', '소형', '초식', '육식'];

  const [seenClasses] = useState([
    { name: '🐎 말', attrs: [0, 0, 1, 0, 0, 0, 1, 0, 1, 0] },
    { name: '🐅 호랑이', attrs: [1, 0, 1, 0, 0, 0, 1, 0, 0, 1] },
    { name: '🐄 소', attrs: [0, 1, 1, 0, 0, 0, 1, 0, 1, 0] },
    { name: '🦅 독수리', attrs: [0, 0, 0, 1, 1, 0, 0, 1, 0, 1] },
    { name: '🐧 펭귄', attrs: [0, 0, 0, 1, 1, 1, 0, 1, 0, 1] },
  ]);

  const [queryAttrs, setQueryAttrs] = useState([1, 0, 1, 0, 0, 0, 0, 0, 1, 0]);

  const similarities = useMemo(() => {
    return seenClasses.map(cls => {
      const dotProduct = cls.attrs.reduce((sum, a, i) => sum + a * queryAttrs[i], 0);
      const normA = Math.sqrt(cls.attrs.reduce((s, a) => s + a * a, 0)) || 1;
      const normB = Math.sqrt(queryAttrs.reduce((s, a) => s + a * a, 0)) || 1;
      return { name: cls.name, score: dotProduct / (normA * normB) };
    });
  }, [seenClasses, queryAttrs]);

  const sorted = [...similarities].sort((a, b) => b.score - a.score);
  const bestMatch = sorted[0];

  const toggleAttr = (i) => {
    const nq = [...queryAttrs];
    nq[i] = nq[i] === 1 ? 0 : 1;
    setQueryAttrs(nq);
  };

  const presets = [
    { label: '🦓 얼룩말 (줄무늬+네발+초식)', attrs: [1, 0, 1, 0, 0, 0, 0, 0, 1, 0] },
    { label: '🐆 표범 (점박이+네발+육식)', attrs: [0, 1, 1, 0, 0, 0, 0, 0, 0, 1] },
    { label: '🦈 상어 (수중+대형+육식)', attrs: [0, 0, 0, 0, 0, 1, 1, 0, 0, 1] },
    { label: '🦜 앵무새 (두발+날개+소형)', attrs: [0, 0, 0, 1, 1, 0, 0, 1, 0, 0] },
  ];

  return (
    <div className="demo">
      <div className="demo__section">
        <h3>Zero-Shot Learning이 뭔가요?</h3>
        <p className="demo__help">
          학습할 때 <strong>한 번도 본 적 없는</strong> 동물도 맞출 수 있을까?<br/>
          "줄무늬가 있고, 네 발이고, 초식동물" → 이건 <strong>얼룩말</strong>이겠네!<br/>
          이처럼 <strong>속성(attribute)</strong>의 조합으로 새로운 클래스를 추론하는 기술입니다.
        </p>
      </div>

      <div className="demo__section">
        <h3>Step 1. 학습된 동물들 (Seen Classes)</h3>
        <p className="demo__help">AI가 이미 학습한 동물 5종과 각각의 속성 벡터입니다.</p>
        <div className="zsl__seen-table">
          <table>
            <thead>
              <tr>
                <th>동물</th>
                {allAttributes.map((a, i) => <th key={i} className="zsl__attr-header">{a}</th>)}
              </tr>
            </thead>
            <tbody>
              {seenClasses.map((cls, ci) => (
                <tr key={ci}>
                  <td className="zsl__class-name">{cls.name}</td>
                  {cls.attrs.map((v, ai) => (
                    <td key={ai} className={`zsl__attr-cell ${v ? 'zsl__attr-cell--on' : ''}`}>
                      {v ? '✓' : '·'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="demo__section">
        <h3>Step 2. 처음 보는 동물 설명하기 (Query)</h3>
        <p className="demo__help">
          아래 속성 버튼을 <strong>클릭</strong>해서 새로운 동물의 특징을 조합해 보세요.<br/>
          프리셋을 누르면 바로 채워집니다.
        </p>
        <div className="zsl__presets">
          {presets.map((p, i) => (
            <button key={i} className="btn btn--ghost btn--sm" onClick={() => setQueryAttrs([...p.attrs])}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="zsl__query">
          {allAttributes.map((a, i) => (
            <button
              key={i}
              className={`zsl__query-btn ${queryAttrs[i] ? 'zsl__query-btn--on' : ''}`}
              onClick={() => toggleAttr(i)}
            >
              {a} {queryAttrs[i] ? '✓' : ''}
            </button>
          ))}
        </div>
        <div className="zsl__query-vector">
          벡터: [{queryAttrs.join(', ')}]
        </div>
      </div>

      <div className="demo__section">
        <h3>Step 3. 코사인 유사도로 가장 가까운 동물 찾기</h3>
        <p className="demo__help">
          query 벡터와 각 동물의 속성 벡터 간 <strong>코사인 유사도</strong>를 계산합니다.<br/>
          유사도 = (A·B) / (|A| × |B|). 1에 가까울수록 비슷합니다.
        </p>
        <div className="zsl__results">
          {sorted.map((r, i) => (
            <motion.div
              key={r.name}
              className={`zsl__result ${i === 0 ? 'zsl__result--best' : ''}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <span className="zsl__result-name">{r.name}</span>
              <div className="zsl__result-bar-wrap">
                <motion.div
                  className="zsl__result-bar"
                  animate={{ width: `${Math.max(0, r.score * 100)}%` }}
                  style={{ background: i === 0 ? 'var(--gradient-primary)' : 'var(--bg-elevated)' }}
                />
              </div>
              <span className="zsl__result-score">{(r.score * 100).toFixed(1)}%</span>
            </motion.div>
          ))}
        </div>
        {bestMatch && (
          <motion.div className="demo__insight" initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={bestMatch.name}>
            🎯 이 속성 조합과 가장 유사한 동물은 <strong>{bestMatch.name}</strong> (유사도 {(bestMatch.score * 100).toFixed(1)}%)
            {bestMatch.score < 0.6 && ' — 유사도가 낮아 새로운 종일 가능성이 높습니다!'}
          </motion.div>
        )}
      </div>

      <div className="demo__section">
        <h3>핵심 수식</h3>
        <div className="demo__formula-box">
          <code>similarity(x, y) = (x · y) / (‖x‖ × ‖y‖)</code>
          <p>x = 새 동물의 속성 벡터 | y = 학습된 동물의 속성 벡터<br/>
          두 벡터가 같은 방향을 가리킬수록 유사도가 1에 가까워집니다.</p>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function PaperViz() {
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [showOriginal, setShowOriginal] = useState(false);

  if (!selectedPaper) {
    return (
      <div className="paper-viz">
        <div className="container">
          <motion.div className="paper-viz__header" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="badge">📄 Paper Visualization</span>
            <h1>논문 시각화 실습</h1>
            <p className="paper-viz__subtitle">
              수식과 아키텍처를 직접 만져보며 이해하세요. 값을 바꾸면 결과가 실시간으로 변합니다.
            </p>
          </motion.div>
          <div className="paper-list">
            {papers.map((p, i) => (
              <motion.div
                key={p.id}
                className="card paper-list__card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => setSelectedPaper(p)}
              >
                <span className="paper-list__icon">{p.icon}</span>
                <div className="paper-list__content">
                  <div className="paper-list__tags">
                    {p.tags.map(t => <span key={t} className="badge">{t}</span>)}
                  </div>
                  <h3>{p.title}</h3>
                  <p className="paper-list__meta">{p.authors}, {p.year} · {p.venue} · 인용 {p.citations}</p>
                  <p className="paper-list__summary">{p.summary}</p>
                  <button className="btn btn--primary btn--sm">시각화 체험 →</button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="paper-viz">
      <div className="container">
        <div className="paper-detail__header">
          <button className="btn btn--ghost btn--sm" onClick={() => setSelectedPaper(null)}>← 목록으로</button>
          <div className="paper-detail__title-area">
            <span className="paper-detail__icon">{selectedPaper.icon}</span>
            <div>
              <h1>{selectedPaper.title}</h1>
              <p className="paper-detail__meta">{selectedPaper.authors}, {selectedPaper.year} · {selectedPaper.venue}</p>
            </div>
          </div>
          <div className="paper-detail__actions">
            <button
              className={`btn btn--sm ${showOriginal ? 'btn--primary' : 'btn--ghost'}`}
              onClick={() => setShowOriginal(!showOriginal)}
            >
              📜 {showOriginal ? '원본 숨기기' : '논문 원본 보기'}
            </button>
            <button className="btn btn--ghost btn--sm">🚀 Web IDE에서 코드 실행</button>
          </div>
        </div>

        <div className={`paper-detail__layout ${showOriginal ? 'paper-detail__layout--split' : ''}`}>
          {showOriginal && (
            <motion.div
              className="paper-detail__original card"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: '100%' }}
              exit={{ opacity: 0, width: 0 }}
            >
              <h3>📜 논문 원문 (주요 발췌)</h3>
              {selectedPaper.id === 'transformer' ? (
                <div className="paper-original__content">
                  <h4>Abstract</h4>
                  <p>The dominant sequence transduction models are based on complex recurrent or convolutional neural networks that include an encoder and a decoder. The best performing models also connect the encoder and decoder through an attention mechanism. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.</p>
                  <h4>3.2 Attention</h4>
                  <p>An attention function can be described as mapping a query and a set of key-value pairs to an output, where the query, keys, values, and output are all vectors. The output is computed as a weighted sum of the values, where the weight assigned to each value is computed by a compatibility function of the query with the corresponding key.</p>
                  <h4>3.2.1 Scaled Dot-Product Attention</h4>
                  <p>We call our particular attention "Scaled Dot-Product Attention". The input consists of queries and keys of dimension d_k, and values of dimension d_v. We compute the dot products of the query with all keys, divide each by √d_k, and apply a softmax function to obtain the weights on the values.</p>
                  <p><em>In practice, we compute the attention function on a set of queries simultaneously, packed together into a matrix Q.</em></p>
                </div>
              ) : (
                <div className="paper-original__content">
                  <h4>Abstract</h4>
                  <p>In zero-shot learning (ZSL), a classifier is trained to recognize objects from classes not seen during training. The key idea is to transfer knowledge from seen to unseen classes by exploiting a shared semantic space (e.g., attributes or word vectors) that connects them.</p>
                  <h4>2. Problem Definition</h4>
                  <p>Given a set of seen classes S with labeled training data, and a set of unseen classes U with no training data, the goal is to learn a classifier f: X → Y that can classify instances from unseen classes. The bridge between seen and unseen classes is a class-level semantic representation (attributes).</p>
                  <h4>3. Attribute-based Classification</h4>
                  <p>Each class y is associated with a semantic attribute vector a(y) ∈ R^A. At test time, an unseen class is recognized by finding the class whose attribute vector is most compatible with the predicted attributes of the input.</p>
                </div>
              )}
            </motion.div>
          )}

          <div className="paper-detail__viz">
            {selectedPaper.id === 'transformer' ? <TransformerDemo /> : <ZSLDemo />}
          </div>
        </div>
      </div>
    </div>
  );
}
