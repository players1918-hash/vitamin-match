/**
 * 유명 제조사 로고 매핑
 * 각 제조사별 로고 URL과 배경색을 정의합니다.
 */

export interface BrandInfo {
  logo?: string;
  bgColor: string;
  textColor: string;
  initial: string;
}

export const BRAND_LOGOS: Record<string, BrandInfo> = {
  // 국내 대형 제약사
  '종근당건강': { bgColor: '#1a5f7a', textColor: '#fff', initial: '종' },
  '종근당': { bgColor: '#1a5f7a', textColor: '#fff', initial: '종' },
  '정관장': { bgColor: '#8b0000', textColor: '#fff', initial: '정' },
  '유한양행': { bgColor: '#004a8d', textColor: '#fff', initial: '유' },
  'JW중외제약': { bgColor: '#003d7c', textColor: '#fff', initial: 'JW' },
  '동국제약': { bgColor: '#0066cc', textColor: '#fff', initial: '동' },
  '녹십자웰빙': { bgColor: '#00703c', textColor: '#fff', initial: '녹' },
  '녹십자': { bgColor: '#00703c', textColor: '#fff', initial: '녹' },
  '광동제약': { bgColor: '#e31837', textColor: '#fff', initial: '광' },
  '대웅제약': { bgColor: '#0033a0', textColor: '#fff', initial: '대' },
  '일동제약': { bgColor: '#002d72', textColor: '#fff', initial: '일' },
  '한미약품': { bgColor: '#e4002b', textColor: '#fff', initial: '한' },
  '보령': { bgColor: '#00467f', textColor: '#fff', initial: '보' },
  '휴럼': { bgColor: '#ff6b35', textColor: '#fff', initial: '휴' },
  '일양약품': { bgColor: '#0066b3', textColor: '#fff', initial: '일' },
  '고려은단': { bgColor: '#c41e3a', textColor: '#fff', initial: '고' },

  // 건강식품 브랜드
  '비타민하우스': { bgColor: '#ff9900', textColor: '#fff', initial: 'V' },
  '뉴트리원': { bgColor: '#00a86b', textColor: '#fff', initial: 'N' },
  '안국건강': { bgColor: '#003366', textColor: '#fff', initial: '안' },
  '닥터린': { bgColor: '#2563eb', textColor: '#fff', initial: 'D' },
  '에스더포뮬러': { bgColor: '#7c3aed', textColor: '#fff', initial: 'E' },
  '뉴트리코어': { bgColor: '#059669', textColor: '#fff', initial: 'N' },
  '순수식품': { bgColor: '#16a34a', textColor: '#fff', initial: '순' },
  '락티브': { bgColor: '#0891b2', textColor: '#fff', initial: 'L' },
  '이너랩': { bgColor: '#8b5cf6', textColor: '#fff', initial: 'I' },
  '네이처메이드': { bgColor: '#15803d', textColor: '#fff', initial: 'N' },

  // 해외 브랜드
  'GNC': { bgColor: '#000000', textColor: '#ffd700', initial: 'G' },
  '솔가': { bgColor: '#004d40', textColor: '#fff', initial: 'S' },
  '나우푸드': { bgColor: '#ff6600', textColor: '#fff', initial: 'N' },
  '뉴스킨': { bgColor: '#005eb8', textColor: '#fff', initial: 'Nu' },
  '네이처스바운티': { bgColor: '#2e8b57', textColor: '#fff', initial: 'NB' },
  '캘리포니아골드': { bgColor: '#daa520', textColor: '#000', initial: 'CG' },
  '네추럴라이즈': { bgColor: '#228b22', textColor: '#fff', initial: 'NL' },
  '닥터스베스트': { bgColor: '#dc2626', textColor: '#fff', initial: 'DB' },
  '라이프익스텐션': { bgColor: '#1e40af', textColor: '#fff', initial: 'LE' },
  '자로우포뮬라': { bgColor: '#059669', textColor: '#fff', initial: 'J' },
  '쏜리서치': { bgColor: '#6366f1', textColor: '#fff', initial: 'T' },
  '콤비타': { bgColor: '#fbbf24', textColor: '#000', initial: 'C' },

  // 유통사
  '쿠팡': { bgColor: '#e31837', textColor: '#fff', initial: 'C' },
};

export function getBrandInfo(brand: string): BrandInfo {
  // 정확한 매칭 먼저
  if (BRAND_LOGOS[brand]) {
    return BRAND_LOGOS[brand];
  }

  // 부분 매칭 시도
  for (const [key, value] of Object.entries(BRAND_LOGOS)) {
    if (brand.includes(key) || key.includes(brand)) {
      return value;
    }
  }

  // 기본값: 브랜드 첫 글자로 초성 생성
  const initial = brand.charAt(0).toUpperCase();
  const hashCode = brand.split('').reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  
  // 해시 기반 색상 생성
  const colors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
    '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
  ];
  const bgColor = colors[Math.abs(hashCode) % colors.length];

  return { bgColor, textColor: '#fff', initial };
}
