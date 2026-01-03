/**
 * 네이버 쇼핑 API 연동 모듈
 * 영양제/건강기능식품 제품 정보를 검색합니다.
 */

// 네이버 API 응답 타입 정의
interface NaverShoppingItem {
  title: string;           // 제품명 (HTML 태그 포함)
  link: string;            // 제품 페이지 링크
  image: string;           // 이미지 URL
  lprice: string;          // 최저가
  hprice: string;          // 최고가
  mallName: string;        // 판매처
  productId: string;       // 제품 ID
  productType: string;     // 제품 타입
  brand: string;           // 브랜드
  maker: string;           // 제조사
  category1: string;       // 대분류
  category2: string;       // 중분류
  category3: string;       // 소분류
  category4: string;       // 세분류
}

interface NaverShoppingResponse {
  lastBuildDate: string;
  total: number;
  start: number;
  display: number;
  items: NaverShoppingItem[];
}

// HTML 태그 제거 함수
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "");
}

// 카테고리 매핑 함수
function mapToCategory(item: NaverShoppingItem): string {
  const cat3 = item.category3?.toLowerCase() || "";
  const cat4 = item.category4?.toLowerCase() || "";
  const title = item.title.toLowerCase();

  if (title.includes("비타민") || cat3.includes("비타민")) {
    return "vitamin";
  }
  if (title.includes("오메가") || title.includes("유산균") || title.includes("프로바이오틱")) {
    return "omega";
  }
  if (title.includes("루테인") || title.includes("눈") || title.includes("관절") || title.includes("간")) {
    return "eye";
  }
  if (title.includes("칼슘") || title.includes("마그네슘") || title.includes("아연") || title.includes("철분")) {
    return "mineral";
  }
  if (title.includes("홍삼") || title.includes("녹용") || title.includes("한방")) {
    return "oriental";
  }
  return "vitamin"; // 기본값
}

// 소분류 추출 함수
function extractSubCategory(item: NaverShoppingItem): string {
  const title = item.title.toLowerCase();
  
  if (title.includes("비타민c") || title.includes("비타민 c")) return "비타민C";
  if (title.includes("비타민d") || title.includes("비타민 d")) return "비타민D";
  if (title.includes("비타민b") || title.includes("비타민 b")) return "비타민B군";
  if (title.includes("종합비타민") || title.includes("멀티비타민")) return "종합비타민";
  if (title.includes("오메가3") || title.includes("오메가-3")) return "오메가3";
  if (title.includes("유산균") || title.includes("프로바이오틱")) return "유산균";
  if (title.includes("루테인")) return "루테인";
  if (title.includes("밀크씨슬")) return "밀크씨슬";
  if (title.includes("칼슘")) return "칼슘";
  if (title.includes("마그네슘")) return "마그네슘";
  if (title.includes("아연")) return "아연";
  if (title.includes("철분")) return "철분";
  if (title.includes("홍삼")) return "홍삼";
  if (title.includes("녹용")) return "녹용";
  if (title.includes("msm") || title.includes("관절")) return "MSM/관절";
  
  return item.category4 || item.category3 || "기타";
}

// 원료 타입 추정 함수
function estimateSourceType(title: string): "natural" | "synthetic" | "mixed" {
  const lowerTitle = title.toLowerCase();
  
  if (lowerTitle.includes("천연") || lowerTitle.includes("유기농") || lowerTitle.includes("식물성")) {
    return "natural";
  }
  if (lowerTitle.includes("합성")) {
    return "synthetic";
  }
  return "mixed"; // 기본값
}

// 초기 점수 계산 (실제 성분 정보 없이 추정)
function calculateInitialScores(item: NaverShoppingItem): { composition: number; certification: number; reliability: number; total: number } {
  let composition = 35; // 기본 성분 점수 (50점 만점)
  let certification = 20; // 기본 인증 점수 (30점 만점)
  let reliability = 12; // 기본 신뢰도 점수 (20점 만점)
  
  const title = item.title.toLowerCase();
  const brand = item.brand?.toLowerCase() || "";
  
  // 천연/유기농 표시 시 성분 점수 추가
  if (title.includes("천연") || title.includes("유기농")) {
    composition += 8;
  }
  
  // GMP 인증 표시 시 인증 점수 추가
  if (title.includes("gmp")) {
    certification += 5;
  }
  
  // 건강기능식품 표시 시 인증 점수 추가
  if (title.includes("건강기능식품")) {
    certification += 5;
  }
  
  // 유명 브랜드 신뢰도 점수 추가
  const trustedBrands = ["유한양행", "종근당", "동아", "녹십자", "한미약품", "일동제약", "안국건강", "뉴트리원"];
  if (trustedBrands.some(b => brand.includes(b) || title.includes(b))) {
    reliability += 5;
  }
  
  const total = composition + certification + reliability;
  
  return {
    composition: Math.min(composition, 50),
    certification: Math.min(certification, 30),
    reliability: Math.min(reliability, 20),
    total: Math.min(total, 100),
  };
}

// 배지 추출 함수
function extractBadges(item: NaverShoppingItem): string[] {
  const badges: string[] = [];
  const title = item.title.toLowerCase();
  
  if (title.includes("gmp")) badges.push("GMP");
  if (title.includes("건강기능식품")) badges.push("건강기능식품");
  if (title.includes("천연") || title.includes("유기농")) badges.push("천연유래");
  if (title.includes("rtg") || title.includes("알티지")) badges.push("rTG형");
  if (title.includes("프리미엄")) badges.push("프리미엄");
  if (title.includes("식물성")) badges.push("식물성캡슐");
  
  return badges;
}

/**
 * 네이버 쇼핑 API 검색
 * @param query 검색어
 * @param display 결과 개수 (기본 20, 최대 100)
 * @param start 시작 위치 (1~1000)
 */
export async function searchNaverShopping(
  query: string, 
  display: number = 20, 
  start: number = 1
): Promise<NaverShoppingResponse | null> {
  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;
  
  if (!clientId || !clientSecret) {
    console.error("네이버 API 키가 설정되지 않았습니다.");
    return null;
  }
  
  try {
    const url = `https://openapi.naver.com/v1/search/shop.json?query=${encodeURIComponent(query)}&display=${display}&start=${start}&sort=sim`;
    
    const response = await fetch(url, {
      headers: {
        "X-Naver-Client-Id": clientId,
        "X-Naver-Client-Secret": clientSecret,
      },
    });
    
    if (!response.ok) {
      console.error(`네이버 API 오류: ${response.status} ${response.statusText}`);
      return null;
    }
    
    const data = await response.json() as NaverShoppingResponse;
    return data;
  } catch (error) {
    console.error("네이버 API 호출 실패:", error);
    return null;
  }
}

/**
 * 네이버 쇼핑 제품을 DB 형식으로 변환
 * 모든 필드에 기본값을 설정하여 스키마 검증을 통과하도록 함
 */
export function convertNaverItemToProduct(item: NaverShoppingItem) {
  const price = parseInt(item.lprice) || 0;
  const scores = calculateInitialScores(item);
  
  // 정 수 추정 (기본값 60정)
  const estimatedTablets = 60;
  const costPerTablet = price > 0 ? Math.round(price / estimatedTablets) : 0;
  
  // 배지 추출 (항상 배열 반환 보장)
  const badges = extractBadges(item) || [];
  
  // 제품명과 브랜드 정리
  const cleanName = stripHtml(item.title) || "제품명 없음";
  const brand = item.brand || item.maker || item.mallName || "미확인";
  
  return {
    name: cleanName,
    brand,
    price: price > 0 ? price : 10000, // 가격이 없으면 기본값
    image: item.image || null,
    category: mapToCategory(item),
    subCategory: extractSubCategory(item),
    totalTablets: estimatedTablets,
    dailyDosage: 1,
    mainIngredient: extractSubCategory(item),
    mainIngredientAmount: "정보없음",
    sourceType: estimateSourceType(item.title),
    costPerTablet,
    scoreComposition: scores.composition,
    scoreCertification: scores.certification,
    scoreReliability: scores.reliability,
    scoreTotal: scores.total,
    badges, // 항상 배열
    description: `${brand}에서 만든 ${cleanName}입니다.`,
    externalApiSource: "naver" as const,
    externalProductId: item.productId || null,
  };
}

/**
 * 영양제 키워드로 제품 검색 및 변환
 */
export async function fetchSupplementProducts(keyword: string, count: number = 20) {
  // "영양제" 또는 "건강기능식품" 키워드 추가하여 정확도 향상
  const searchQuery = `${keyword} 건강기능식품`;
  
  const response = await searchNaverShopping(searchQuery, count);
  
  if (!response || !response.items) {
    return [];
  }
  
  return response.items.map(convertNaverItemToProduct);
}
