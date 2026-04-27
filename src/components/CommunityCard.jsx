import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import './CommunityCard.css';

export default function CommunityCard({ post, index }) {
  return (
    <motion.article
      className="community-card card"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
    >
      <div className="community-card__header">
        <div className="community-card__author">
          <span className="community-card__avatar">{post.avatar}</span>
          <div>
            <span className="community-card__name">{post.author}</span>
            <span className="community-card__role">{post.role}</span>
          </div>
        </div>
        <span className="community-card__time">{post.timeAgo}</span>
      </div>

      <h3 className="community-card__title">{post.title}</h3>
      <p className="community-card__summary">{post.summary}</p>

      <div className="community-card__tags">
        {post.tags.map((tag) => (
          <span key={tag} className="badge">{tag}</span>
        ))}
      </div>

      <div className="community-card__meta">
        <div className="community-card__stats">
          <span className="community-card__stat">❤️ {post.likes}</span>
          <span className="community-card__stat">💬 {post.comments}</span>
          <span className="community-card__stat">👁️ {post.views}</span>
        </div>

        <div className="community-card__info">
          {post.model && (
            <span className="badge badge--purple">🧠 {post.model}</span>
          )}
          {post.gpu && (
            <span className="badge badge--green">⚡ {post.gpu}</span>
          )}
          {post.accuracy && (
            <span className="badge badge--yellow">🎯 {post.accuracy}</span>
          )}
        </div>
      </div>

      <div className="community-card__actions">
        {post.hasCode && (
          <Link to="/ide" className="btn btn--ghost btn--sm">
            ▶ 코드 실행해보기
          </Link>
        )}
        {post.hasDataset && (
          <Link to="/ide" className="btn btn--ghost btn--sm">
            📂 데이터셋 가져오기
          </Link>
        )}
      </div>
    </motion.article>
  );
}
