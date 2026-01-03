/**
 * 영양제 종합 점수 계산 모듈
 * 
 * 총점 100점 구조:
 * - 원료·성분 점수: 50점
 * - 인증 점수: 30점
 * - 투명성 점수: 20점
 */

// 첨가물 목록 (감점 대상)
const ADDITIVES_PENALTY: Record<string, number> = {
  '이산화규소': 1,
  '스테아린산마그네슘': 1,
  '스테아린산 마그네슘': 1,
  '합성착색료': 2,
  '착색료': 2,
  '합성향료': 2,
  '향료': 1,
  '백설탕': 2,
  '설탕': 1,
  '포도당': 1,
  '과당': 1,
  '말토덱스트린': 1,
  '코팅제': 1,
  'hpmc': 1,
  '카르나우바왁스': 1,
};

// 인증 점수 매핑
const CERTIFICATION_SCORES: Record<string, number> = {
  '건강기능식품': 10,
  '식약처인증': 10,
  'GMP': 8,
  'CGMP': 8,
  'HACCP': 5,
  'ISO22000': 5,
  'ISO 22000': 5,
  'USDA': 3,
  'FDA등록': 2,
  '유기농': 3,
  '무첨가': 2,
  '비건': 2,
};

// 추가 신뢰 요소 점수
const TRUST_SCORES: Record<string, number> = {
  '시험성적서': 5,
  '시험성적서공개': 5,
  '품질검사': 3,
  '정기검사': 3,
};

export interface ScoreInput {
  mainIngredientAmount: string;
  recommendedAmount?: number;
  sourceType: 'natural' | 'synthetic' | 'mixed';
  originCountry?: string;
  rawMaterials?: string;
  badges?: string[];
  hasDetailedInfo?: boolean;
  hasManufacturerInfo?: boolean;
  hasCautions?: boolean;
  hasContactInfo?: boolean;
  externalProductId?: string | null;
}

export interface ScoreResult {
  composition: number;
  certification: number;
  transparency: number;
  total: number;
  breakdown: {
    ingredientAmount: number;
    ingredientGrade: number;
    additivePenalty: number;
    certifications: number;
    trustFactors: number;
    infoDisclosure: number;
    consumerFriendly: number;
  };
}

/**
 * 함량 문자열에서 숫자 추출 (mg, g, IU 등)
 */
function parseAmount(amountStr: string): { value: number; unit: string } | null {
  if (!amountStr || amountStr === '정보없음') return null;
  
  const match = amountStr.match(/(\d+(?:\.\d+)?)\s*(mg|g|iu|mcg|μg|%)?/i);
  if (!match) return null;
  
  return {
    value: parseFloat(match[1]),
    unit: (match[2] || 'mg').toLowerCase(),
  };
}

/**
 * 1-1. 핵심 성분 함량 점수 (25점)
 */
function calculateIngredientAmountScore(
  amountStr: string,
  recommendedAmount?: number
): number {
  const parsed = parseAmount(amountStr);
  
  if (!parsed) return 0;
  
  if (!recommendedAmount) {
    if (parsed.value >= 1000) return 20;
    if (parsed.value >= 500) return 18;
    if (parsed.value >= 100) return 15;
    if (parsed.value >= 50) return 12;
    if (parsed.value >= 10) return 8;
    return 5;
  }
  
  const ratio = (parsed.value / recommendedAmount) * 100;
  
  if (ratio >= 100) return 25;
  if (ratio >= 80) return 20;
  if (ratio >= 50) return 15;
  if (ratio >= 30) return 8;
  return 3;
}

/**
 * 1-2. 원료 등급 / 원산지 점수 (15점)
 * 사용자 기준:
 * - 천연 유래 + 원산지 명시: 15점
 * - 천연/합성 혼합: 10점
 * - 합성 원료: 5점
 * - 원료 출처 미표기: 0점
 */
function calculateIngredientGradeScore(
  sourceType: 'natural' | 'synthetic' | 'mixed',
  originCountry?: string,
  rawMaterials?: string
): number {
  const hasOrigin = !!(originCountry && originCountry !== '미표기' && originCountry !== '정보없음');
  const hasRawMaterialsInfo = !!(rawMaterials && rawMaterials.length > 5);
  
  if (sourceType === 'natural' && hasOrigin) {
    return 15;
  }
  
  if (sourceType === 'natural' && hasRawMaterialsInfo) {
    return 12;
  }
  
  if (sourceType === 'mixed') {
    return 10;
  }
  
  if (sourceType === 'synthetic') {
    return 5;
  }
  
  if (!hasRawMaterialsInfo && !hasOrigin) {
    return 0;
  }
  
  return 5;
}

/**
 * 1-3. 부원료/첨가물 감점 (10점)
 * 기본 10점에서 첨가물 사용 시 감점
 * 5개 이상 사용 시 추가 -5점
 */
function calculateAdditivePenalty(rawMaterials?: string): number {
  if (!rawMaterials || rawMaterials.length === 0) {
    return 10;
  }
  
  const normalized = rawMaterials.toLowerCase();
  let penalty = 0;
  let additiveCount = 0;
  
  for (const [additive, points] of Object.entries(ADDITIVES_PENALTY)) {
    if (normalized.includes(additive.toLowerCase())) {
      penalty += points;
      additiveCount++;
    }
  }
  
  if (additiveCount >= 5) {
    penalty += 5;
  }
  
  return Math.max(0, 10 - penalty);
}

/**
 * 2-1. 필수 인증 점수 (20점)
 */
function calculateCertificationScore(badges?: string[]): number {
  if (!badges || badges.length === 0) return 0;
  
  let score = 0;
  const appliedCerts = new Set<string>();
  
  for (const badge of badges) {
    const normalizedBadge = badge.toLowerCase().replace(/\s/g, '');
    
    for (const [cert, points] of Object.entries(CERTIFICATION_SCORES)) {
      const normalizedCert = cert.toLowerCase().replace(/\s/g, '');
      if (normalizedBadge.includes(normalizedCert) && !appliedCerts.has(cert)) {
        score += points;
        appliedCerts.add(cert);
      }
    }
  }
  
  return Math.min(score, 20);
}

/**
 * 2-2. 추가 신뢰 요소 점수 (10점)
 */
function calculateTrustScore(
  badges?: string[],
  externalProductId?: string | null
): number {
  let score = 0;
  
  if (externalProductId) {
    score += 3;
  }
  
  if (badges) {
    for (const badge of badges) {
      const normalizedBadge = badge.toLowerCase().replace(/\s/g, '');
      for (const [trust, points] of Object.entries(TRUST_SCORES)) {
        if (normalizedBadge.includes(trust.toLowerCase().replace(/\s/g, ''))) {
          score += points;
        }
      }
    }
  }
  
  return Math.min(score, 10);
}

/**
 * 3-1. 정보 공개 수준 (10점)
 * - 성분 함량 mg 단위 공개: 4점
 * - 원료 출처 명시: 3점
 * - 제조사/유통사 명확: 3점
 */
function calculateInfoDisclosureScore(input: ScoreInput): number {
  let score = 0;
  
  const parsed = parseAmount(input.mainIngredientAmount);
  if (parsed && parsed.value > 0) {
    score += 4;
  }
  
  if (input.rawMaterials && input.rawMaterials.length > 10) {
    score += 3;
  }
  
  if (input.hasManufacturerInfo === true) {
    score += 3;
  }
  
  return Math.min(score, 10);
}

/**
 * 3-2. 소비자 친화성 (10점)
 * - 상세 설명 페이지 충실: 5점
 * - 주의사항/부작용 명시: 3점
 * - 문의 채널 명확: 2점
 */
function calculateConsumerFriendlyScore(input: ScoreInput): number {
  let score = 0;
  
  if (input.hasDetailedInfo === true) {
    score += 5;
  }
  
  if (input.hasCautions === true) {
    score += 3;
  }
  
  if (input.hasContactInfo === true) {
    score += 2;
  }
  
  return Math.min(score, 10);
}

/**
 * 종합 점수 계산
 */
export function calculateProductScore(input: ScoreInput): ScoreResult {
  const ingredientAmount = calculateIngredientAmountScore(
    input.mainIngredientAmount,
    input.recommendedAmount
  );
  const ingredientGrade = calculateIngredientGradeScore(
    input.sourceType,
    input.originCountry,
    input.rawMaterials
  );
  const additivePenalty = calculateAdditivePenalty(input.rawMaterials);
  
  const certifications = calculateCertificationScore(input.badges);
  const trustFactors = calculateTrustScore(input.badges, input.externalProductId);
  
  const infoDisclosure = calculateInfoDisclosureScore(input);
  const consumerFriendly = calculateConsumerFriendlyScore(input);
  
  const composition = ingredientAmount + ingredientGrade + additivePenalty;
  const certification = certifications + trustFactors;
  const transparency = infoDisclosure + consumerFriendly;
  
  return {
    composition: Math.min(composition, 50),
    certification: Math.min(certification, 30),
    transparency: Math.min(transparency, 20),
    total: Math.min(composition + certification + transparency, 100),
    breakdown: {
      ingredientAmount,
      ingredientGrade,
      additivePenalty,
      certifications,
      trustFactors,
      infoDisclosure,
      consumerFriendly,
    },
  };
}

/**
 * 가성비 점수 계산
 * 가성비 = (총점 / 100) / 1일 가격
 */
export function calculateValueScore(
  totalScore: number,
  pricePerDay: number
): number {
  if (pricePerDay <= 0) return 0;
  return (totalScore / 100) / pricePerDay;
}

/**
 * 권장 섭취량 데이터베이스 (주요 성분별)
 */
export const RECOMMENDED_AMOUNTS: Record<string, number> = {
  '비타민C': 100,
  '비타민D': 400,
  '비타민B1': 1.2,
  '비타민B2': 1.4,
  '비타민B6': 1.5,
  '비타민B12': 2.4,
  '엽산': 400,
  '비오틴': 30,
  '판토텐산': 5,
  '나이아신': 16,
  '비타민A': 700,
  '비타민E': 11,
  '비타민K': 80,
  '칼슘': 700,
  '마그네슘': 315,
  '아연': 8.5,
  '철분': 12,
  '셀레늄': 55,
  '오메가3': 500,
  'EPA': 300,
  'DHA': 200,
  '루테인': 10,
  '유산균': 1000000000,
  '프로바이오틱스': 1000000000,
  '홍삼': 3000,
  '밀크씨슬': 130,
  '코엔자임Q10': 100,
};

/**
 * 주 성분명으로 권장량 조회
 */
export function getRecommendedAmount(mainIngredient: string): number | undefined {
  const normalized = mainIngredient.toLowerCase();
  
  for (const [ingredient, amount] of Object.entries(RECOMMENDED_AMOUNTS)) {
    if (normalized.includes(ingredient.toLowerCase())) {
      return amount;
    }
  }
  
  return undefined;
}
