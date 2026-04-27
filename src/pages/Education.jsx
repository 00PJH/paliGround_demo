import { motion } from 'framer-motion';
import './Education.css';

const FEATURES = [
  {
    icon: '🖥️',
    title: '장비 제약 제로',
    desc: '구형 노트북으로도 A5000, A6000급 GPU를 브라우저에서 바로 사용. 학교 전산실 장비 고민이 사라집니다.',
  },
  {
    icon: '📚',
    title: '교수자 대시보드',
    desc: '학생별 학습 진도, 코드 실행 이력, 에러 패턴을 실시간으로 파악. 누가 어디서 막혔는지 한눈에 보입니다.',
  },
  {
    icon: '🔧',
    title: '커스텀 실습 환경',
    desc: '강의 커리큘럼에 맞춰 사전 구성된 환경을 일괄 배포. 학생들이 환경 설정에 시간을 뺏기지 않습니다.',
  },
  {
    icon: '📊',
    title: '자동 채점 시스템',
    desc: '실습 과제 제출 시 자동으로 실행 및 평가. 교수자의 채점 부담을 줄이고 즉각적 피드백을 제공.',
  },
  {
    icon: '🏢',
    title: '기업 사내 교육',
    desc: '사내 AI 교육 프로그램에 플랫폼을 통합. 보안 정책에 맞는 VPC 환경에서도 운영 가능.',
  },
  {
    icon: '💰',
    title: '유연한 과금 체계',
    desc: '학생 수 × 사용 시간 기반 요금. 학기 단위 계약 시 최대 40% 할인. 소규모 스터디도 환영합니다.',
  },
];

const PRICING = [
  {
    name: 'Starter',
    desc: '소규모 스터디·동아리',
    price: '29만원',
    unit: '/월',
    features: ['최대 20명', 'A5000 GPU 2대', '기본 대시보드', '이메일 지원'],
    highlighted: false,
  },
  {
    name: 'University',
    desc: '대학 학과·연구실',
    price: '89만원',
    unit: '/월',
    features: ['최대 80명', 'A5000 4대 + A6000 1대', '교수자 대시보드', '자동 채점', '전담 매니저'],
    highlighted: true,
  },
  {
    name: 'Enterprise',
    desc: '기업 사내 교육',
    price: '별도 협의',
    unit: '',
    features: ['인원 무제한', 'GPU 전용 할당', 'VPC / SSO 연동', 'SLA 99.9%', '온사이트 교육'],
    highlighted: false,
  },
];

export default function Education() {
  return (
    <div className="education">
      <div className="container">
        <motion.div
          className="education__header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="badge badge--green">🎓 B2B Education</span>
          <h1>교육 기관·기업을 위한<br/><span className="gradient-text">맞춤형 AI 실습 환경</span></h1>
          <p className="education__desc">
            "CUDA가 안 깔려요" — 학생이 환경 설정에 2시간을 허비하는 동안 수업은 진행되지 않습니다.
            plAI-ground는 교육자가 커리큘럼에만 집중할 수 있는 환경을 제공합니다.
          </p>
        </motion.div>

        {/* Features Bento Grid */}
        <div className="education__features">
          {FEATURES.map((feat, i) => (
            <motion.div
              key={i}
              className="card education__feature"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <span className="education__feature-icon">{feat.icon}</span>
              <h3>{feat.title}</h3>
              <p>{feat.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Pricing */}
        <div className="education__pricing">
          <h2>가격 플랜</h2>
          <p className="education__pricing-sub">학기 단위 연간 계약 시 최대 40% 할인. 2주 무료 체험 제공.</p>

          <div className="education__pricing-grid">
            {PRICING.map((plan, i) => (
              <motion.div
                key={i}
                className={`card education__plan ${plan.highlighted ? 'education__plan--highlighted' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                {plan.highlighted && <div className="education__plan-badge">추천</div>}
                <h3>{plan.name}</h3>
                <p className="education__plan-desc">{plan.desc}</p>
                <div className="education__plan-price">
                  <span className="education__plan-amount">{plan.price}</span>
                  <span className="education__plan-unit">{plan.unit}</span>
                </div>
                <ul className="education__plan-features">
                  {plan.features.map((f, fi) => (
                    <li key={fi}>✓ {f}</li>
                  ))}
                </ul>
                <button className={`btn ${plan.highlighted ? 'btn--primary' : 'btn--ghost'}`} style={{ width: '100%' }}>
                  {plan.name === 'Enterprise' ? '문의하기' : '2주 무료 체험'}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
