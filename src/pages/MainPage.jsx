import { useState } from 'react';
import { motion } from 'framer-motion';
import CommunityCard from '../components/CommunityCard';
import { communityPosts, trendingTags } from '../data/posts';
import './MainPage.css';

export default function MainPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('전체');

  const filters = ['전체', '코드 포함', '데이터셋 포함', '인기순'];

  const filteredPosts = communityPosts.filter(post => {
    if (activeFilter === '코드 포함') return post.hasCode;
    if (activeFilter === '데이터셋 포함') return post.hasDataset;
    return true;
  }).filter(post =>
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (activeFilter === '인기순') {
    filteredPosts.sort((a, b) => b.likes - a.likes);
  }

  return (
    <div className="main-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero__glow" />
        <div className="container hero__content">
          <motion.div
            className="hero__text"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <span className="badge badge--purple">🚀 GPU 클라우드 실습 환경</span>
            <h1 className="hero__title">
              AI 학습,<br />
              <span className="gradient-text">읽는 것에서 실행하는 것으로.</span>
            </h1>
            <p className="hero__desc">
              A5000 · A6000 GPU 위에서 돌아가는 웹 IDE. 모델 선택 한 번이면 PyTorch, CUDA 환경이 세팅됩니다.
              논문의 수식이 코드로 바뀌고, 학습 과정이 눈앞에 펼쳐지는 경험.
            </p>
            <div className="hero__cta">
              <button className="btn btn--primary btn--lg">무료로 시작하기</button>
              <button className="btn btn--ghost btn--lg">데모 둘러보기 →</button>
            </div>
            <div className="hero__stats">
              <div className="hero__stat">
                <span className="hero__stat-number">14,200+</span>
                <span className="hero__stat-label">활성 사용자</span>
              </div>
              <div className="hero__stat-divider" />
              <div className="hero__stat">
                <span className="hero__stat-number">847</span>
                <span className="hero__stat-label">공유된 실습 코드</span>
              </div>
              <div className="hero__stat-divider" />
              <div className="hero__stat">
                <span className="hero__stat-number">99.2%</span>
                <span className="hero__stat-label">GPU 가동률</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="hero__visual"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <div className="hero__terminal">
              <div className="terminal__header">
                <span className="terminal__dot terminal__dot--red" />
                <span className="terminal__dot terminal__dot--yellow" />
                <span className="terminal__dot terminal__dot--green" />
                <span className="terminal__title">plAI-ground Terminal</span>
              </div>
              <div className="terminal__body">
                <code>
                  <span className="terminal__prompt">$</span> playground setup --model gemma-4-e2b --gpu a5000<br/>
                  <span className="terminal__info">✓ CUDA 12.4 detected</span><br/>
                  <span className="terminal__info">✓ PyTorch 2.4.0+cu124 installing...</span><br/>
                  <span className="terminal__info">✓ transformers==4.45.0</span><br/>
                  <span className="terminal__info">✓ accelerate, bitsandbytes configured</span><br/>
                  <span className="terminal__success">✓ Environment ready in 47s</span><br/>
                  <br/>
                  <span className="terminal__prompt">$</span> <span className="terminal__cursor">|</span>
                </code>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Community Feed Section */}
      <section className="feed section">
        <div className="container">
          <div className="feed__header">
            <div>
              <h2>커뮤니티</h2>
              <p className="feed__subtitle">실습 코드와 데이터셋을 바로 내 IDE로 가져와 실행해 보세요.</p>
            </div>
          </div>

          <div className="feed__controls">
            <div className="feed__search">
              <span className="feed__search-icon">🔍</span>
              <input
                type="text"
                placeholder="모델명, 태그, 키워드로 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="feed__search-input"
              />
            </div>
            <div className="feed__filters">
              {filters.map((f) => (
                <button
                  key={f}
                  className={`feed__filter ${activeFilter === f ? 'feed__filter--active' : ''}`}
                  onClick={() => setActiveFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="feed__layout">
            <div className="feed__grid">
              {filteredPosts.map((post, i) => (
                <CommunityCard key={post.id} post={post} index={i} />
              ))}
            </div>

            <aside className="feed__sidebar">
              <div className="card sidebar__section">
                <h4>🔥 트렌딩 태그</h4>
                <div className="sidebar__tags">
                  {trendingTags.map((tag) => (
                    <button
                      key={tag.name}
                      className="sidebar__tag"
                      onClick={() => setSearchQuery(tag.name)}
                    >
                      <span>{tag.name}</span>
                      <span className="sidebar__tag-count">{tag.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="card sidebar__section">
                <h4>⚡ GPU 현황</h4>
                <div className="sidebar__gpu">
                  <div className="sidebar__gpu-item">
                    <div className="sidebar__gpu-header">
                      <span>A5000 (24GB)</span>
                      <span className="sidebar__gpu-avail">12대 가용</span>
                    </div>
                    <div className="sidebar__gpu-bar">
                      <div className="sidebar__gpu-fill" style={{ width: '65%' }} />
                    </div>
                  </div>
                  <div className="sidebar__gpu-item">
                    <div className="sidebar__gpu-header">
                      <span>A6000 (48GB)</span>
                      <span className="sidebar__gpu-avail">4대 가용</span>
                    </div>
                    <div className="sidebar__gpu-bar">
                      <div className="sidebar__gpu-fill sidebar__gpu-fill--hot" style={{ width: '85%' }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card sidebar__section sidebar__competition">
                <span className="badge badge--yellow">🏆 진행 중</span>
                <h4>제2회 plAI-ground<br/>LLM 경진대회</h4>
                <p className="sidebar__competition-desc">한국어 요약 태스크. 상금 500만원.</p>
                <p className="sidebar__competition-meta">참가팀 142 · D-12</p>
                <button className="btn btn--primary btn--sm" style={{ width: '100%', marginTop: '8px' }}>참가 신청</button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
