import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './Navbar.css';

const navItems = [
  { path: '/', label: '커뮤니티', icon: '💬' },
  { path: '/models', label: '모델 허브', icon: '🧠' },
  { path: '/ide', label: 'Web IDE', icon: '⌨️' },
  { path: '/paper', label: '논문 시각화', icon: '📄' },
  { path: '/training', label: '학습 시각화', icon: '📊' },
  { path: '/portfolio', label: '포트폴리오', icon: '📋' },
  { path: '/competition', label: '경진대회', icon: '🏆' },
  { path: '/education', label: 'B2B 교육', icon: '🎓' },
];

export default function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar__inner container">
        <Link to="/" className="navbar__brand">
          <img src="/logo.png" alt="plAI-ground" className="navbar__logo" />
          <span className="navbar__title">
            pl<span className="gradient-text">AI</span>-ground
          </span>
        </Link>

        <div className={`navbar__links ${mobileOpen ? 'navbar__links--open' : ''}`}>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`navbar__link ${location.pathname === item.path ? 'navbar__link--active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="navbar__link-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>

        <div className="navbar__actions">
          <button className="btn btn--ghost btn--sm">로그인</button>
          <button className="btn btn--primary btn--sm">시작하기</button>
        </div>

        <button
          className="navbar__toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="메뉴 토글"
        >
          <span className={`navbar__hamburger ${mobileOpen ? 'navbar__hamburger--open' : ''}`} />
        </button>
      </div>
    </nav>
  );
}
