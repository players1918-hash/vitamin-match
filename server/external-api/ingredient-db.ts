/**
 * 건강기능식품 영양DB API 연동 모듈
 * 공공데이터포털에서 원료별 분류 정보를 조회합니다.
 * 
 * API: 식품의약품안전처_건강기능식품 영양DB
 * URL: https://www.data.go.kr/data/15085712/openapi.do
 */

// 원료 정보 타입 정의
interface IngredientItem {
  INGRDNT_SEQ?: string;      // 원료 일련번호
  INGRDNT_NM?: string;       // 원료명
  INGRDNT_ENG_NM?: string;   // 원료 영문명
  INGRDNT_LRG_CTGRY_NM?: string;  // 대분류명
  INGRDNT_MED_CTGRY_NM?: string;  // 중분류명
  INGRDNT_SML_CTGRY_NM?: string;  // 소분류명
  INGRDNT_FNCLTY_CN?: string;     // 기능성 내용
  INGRDNT_STD_QTY?: string;       // 기준량
  INGRDNT_UNIT?: string;          // 단위
}

interface IngredientResponse {
  header?: {
    resultCode: string;
    resultMsg: string;
  };
  body?: {
    pageNo: number;
    totalCount: number;
    numOfRows: number;
    items: { item: IngredientItem[] } | IngredientItem[];
  };
}

// 천연 원료 키워드 (식약처 기준: 가공원료, 추출물, 정제물)
const NATURAL_KEYWORDS = [
  '추출물', '추출', '농축액', '농축', '발효물', '발효', '분말', '오일',
  '유래', '식물성', '해조', '효모', '균주', '동물성', '어유',
  '잎', '열매', '뿌리', '껍질', '씨앗', '꽃', '줄기',
  '홍삼', '인삼', '녹차', '마늘', '생강', '강황', '은행잎',
  '프로폴리스', '로열젤리', '꿀', '벌꿀', '초유',
  '유청', '카제인', '대두', '콩', '쌀',
  '크릴', '스피루리나', '클로렐라', '후코이단',
  'EPA', 'DHA', '피쉬오일', '어유',
  '마리골드', '빌베리', '블루베리', '아사이베리',
  '밀크씨슬', '보스웰리아', '쏘팔메토', '노니',
  '알로에', '차전자피', '글루코만난',
];

// 합성 원료 키워드 (식약처 기준: 합성물 = 화학적 반응을 통해 얻은 물질)
const SYNTHETIC_KEYWORDS = [
  // 비타민 합성 형태
  'L-아스코르브산', '아스코르브산', '아스코빌', 
  '레티놀', '레티닐', 'dl-알파', 'dl-a-',
  '티아민', '리보플라빈', '니코틴산', '니코틴아마이드', 'nicotinamide',
  '피리독신', '시아노코발라민', '메코발라민', 
  '콜레칼시페롤', '에르고칼시페롤', 'ergocalciferol',
  '토코페롤', 'tocopherol', '필로퀴논', '메나퀴논',
  '엽산', 'folic acid', '폴산', '폴레이트',
  '판토텐산', 'pantothenic',
  '비오틴', 'biotin',
  
  // 미네랄 합성/정제 형태
  '산화아연', '글루콘산아연', '황산아연', '피콜린산아연',
  '산화마그네슘', '구연산마그네슘', '수산화마그네슘', '글루콘산마그네슘',
  '탄산칼슘', '구연산칼슘', '젖산칼슘', '인산칼슘',
  '황산철', '푸마르산철', '글루콘산철', '헴철',
  '요오드화칼륨', '셀렌산나트륨', '아셀렌산나트륨',
  '황산구리', '황산망간', '크롬', '몰리브덴',
  
  // 기타 합성 성분
  'HCl', 'hydrochloride', '염산염',
  'sulfate', '황산염',
  'oxide', '산화물',
  'gluconate', '글루콘산',
  'citrate', '구연산',
  'phosphate', '인산',
  'carbonate', '탄산',
  'lactate', '젖산',
  'acetate', '아세트산',
  
  // 아미노산 합성 형태
  'L-글루타민', 'L-아르기닌', 'L-시스테인', 'L-트립토판',
  'L-타우린', 'L-카르니틴', 'L-리신', 'L-메티오닌',
];

// 혼합 가능성 높은 키워드 (천연 + 합성 혼합 제품에서 자주 발견)
const MIXED_INDICATORS = [
  '멀티비타민', '종합비타민', '멀티미네랄', '종합영양',
];

/**
 * 원료명을 분석하여 천연/합성/혼합 여부 판별
 * 식약처 기준:
 * - 천연: 가공원료, 추출물, 정제물 (동식물/미생물 유래)
 * - 합성: 화학적 반응을 통해 얻은 물질
 */
export function classifySourceType(rawMaterials: string): 'natural' | 'synthetic' | 'mixed' {
  if (!rawMaterials || rawMaterials.trim() === '') {
    return 'mixed';
  }

  const normalized = rawMaterials.toLowerCase();
  
  // 천연 키워드 카운트
  let naturalCount = 0;
  for (const keyword of NATURAL_KEYWORDS) {
    if (normalized.includes(keyword.toLowerCase())) {
      naturalCount++;
    }
  }
  
  // 합성 키워드 카운트
  let syntheticCount = 0;
  for (const keyword of SYNTHETIC_KEYWORDS) {
    if (normalized.includes(keyword.toLowerCase())) {
      syntheticCount++;
    }
  }
  
  // 혼합 지표 확인
  let hasMixedIndicator = false;
  for (const indicator of MIXED_INDICATORS) {
    if (normalized.includes(indicator.toLowerCase())) {
      hasMixedIndicator = true;
      break;
    }
  }
  
  // 분류 로직
  if (hasMixedIndicator || (naturalCount > 0 && syntheticCount > 0)) {
    return 'mixed';
  }
  
  if (naturalCount > 0 && syntheticCount === 0) {
    return 'natural';
  }
  
  if (syntheticCount > 0 && naturalCount === 0) {
    return 'synthetic';
  }
  
  // 기본값: mixed (정보 불충분)
  return 'mixed';
}

/**
 * 건강기능식품 영양DB API에서 원료 정보 검색
 */
export async function searchIngredients(
  query: string = "",
  pageNo: number = 1,
  numOfRows: number = 100
): Promise<IngredientItem[]> {
  const apiKey = process.env.DATA_GO_KR_API_KEY;
  
  if (!apiKey) {
    console.error("공공데이터포털 API 키가 설정되지 않았습니다.");
    return [];
  }
  
  try {
    // 건강기능식품 영양DB API
    const baseUrl = "http://apis.data.go.kr/1471000/HtfsInfoService02/getHtfsRawmtrlInfo";
    
    const params = new URLSearchParams({
      serviceKey: apiKey,
      pageNo: pageNo.toString(),
      numOfRows: numOfRows.toString(),
      type: "json",
    });
    
    if (query) {
      params.append("rawmtrlNm", query);
    }
    
    const url = `${baseUrl}?${params.toString()}`;
    console.log(`영양DB API 호출: ${query || "전체"} (페이지 ${pageNo})`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`영양DB API 오류: ${response.status} ${response.statusText}`);
      return [];
    }
    
    const text = await response.text();
    
    try {
      const data = JSON.parse(text) as IngredientResponse;
      
      if (data.body?.items) {
        const items = data.body.items;
        if (Array.isArray(items)) {
          return items;
        }
        if ('item' in items && Array.isArray(items.item)) {
          return items.item;
        }
      }
      
      console.log("영양DB API 응답에 items가 없습니다.");
      return [];
    } catch (parseError) {
      console.error("JSON 파싱 오류:", parseError);
      return [];
    }
  } catch (error) {
    console.error("영양DB API 호출 실패:", error);
    return [];
  }
}

/**
 * 건강기능식품 개별인정형 원료 정보 검색
 * API: https://www.data.go.kr/data/15074311/openapi.do
 */
export async function searchIndividualIngredients(
  pageNo: number = 1,
  numOfRows: number = 100
): Promise<any[]> {
  const apiKey = process.env.DATA_GO_KR_API_KEY;
  
  if (!apiKey) {
    console.error("공공데이터포털 API 키가 설정되지 않았습니다.");
    return [];
  }
  
  try {
    // 개별인정형 원료 정보 API
    const baseUrl = "http://apis.data.go.kr/1471000/HtfsIndvdRcognInfo/getHtfsIndvdRcognInfo";
    
    const params = new URLSearchParams({
      serviceKey: apiKey,
      pageNo: pageNo.toString(),
      numOfRows: numOfRows.toString(),
      type: "json",
    });
    
    const url = `${baseUrl}?${params.toString()}`;
    console.log(`개별인정형 API 호출 (페이지 ${pageNo})`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`개별인정형 API 오류: ${response.status}`);
      return [];
    }
    
    const data = await response.json();
    
    if (data.body?.items) {
      const items = data.body.items;
      if (Array.isArray(items)) {
        return items;
      }
      if (items.item && Array.isArray(items.item)) {
        return items.item;
      }
    }
    
    return [];
  } catch (error) {
    console.error("개별인정형 API 호출 실패:", error);
    return [];
  }
}

/**
 * 원료 분류 데이터베이스 (식약처 공식 분류 기준)
 * 고시형 원료 96종 + 주요 개별인정형 원료
 */
export const INGREDIENT_CLASSIFICATION: Record<string, 'natural' | 'synthetic'> = {
  // ===== 천연 유래 원료 (가공원료, 추출물, 정제물) =====
  // 식물성 추출물
  '홍삼': 'natural',
  '인삼': 'natural',
  '녹차추출물': 'natural',
  '은행잎추출물': 'natural',
  '밀크씨슬추출물': 'natural',
  '프로폴리스추출물': 'natural',
  '마늘': 'natural',
  '알로에': 'natural',
  '스피루리나': 'natural',
  '클로렐라': 'natural',
  '마리골드추출물': 'natural',
  '빌베리추출물': 'natural',
  '쏘팔메토추출물': 'natural',
  '보스웰리아추출물': 'natural',
  '달맞이꽃종자유': 'natural',
  '포도씨추출물': 'natural',
  '강황추출물': 'natural',
  '녹용': 'natural',
  '차전자피': 'natural',
  '구아검': 'natural',
  '글루코만난': 'natural',
  '식이섬유': 'natural',
  
  // 동물성 원료
  '오메가3': 'natural',
  '어유': 'natural',
  'EPA': 'natural',
  'DHA': 'natural',
  '크릴오일': 'natural',
  '상어간유': 'natural',
  '초유': 'natural',
  '콜라겐': 'natural',
  '히알루론산': 'natural',
  '글루코사민': 'natural',
  'N-아세틸글루코사민': 'natural',
  'MSM': 'natural',
  '콘드로이친': 'natural',
  '로열젤리': 'natural',
  
  // 미생물 유래
  '유산균': 'natural',
  '프로바이오틱스': 'natural',
  '비피더스균': 'natural',
  '락토바실러스': 'natural',
  '효모': 'natural',
  '코엔자임Q10': 'natural',
  '나토키나제': 'natural',
  
  // 추출/정제물
  '루테인': 'natural',
  '지아잔틴': 'natural',
  '아스타잔틴': 'natural',
  '레시틴': 'natural',
  '포스파티딜세린': 'natural',
  '레스베라트롤': 'natural',
  '퀘르세틴': 'natural',
  '카테킨': 'natural',
  '베타글루칸': 'natural',
  '가르시니아캄보지아추출물': 'natural',
  '테아닌': 'natural',
  '감마리놀렌산': 'natural',
  
  // ===== 합성 원료 (화학적 반응으로 제조) =====
  // 비타민류 (대부분 합성)
  '비타민C': 'synthetic',
  '아스코르브산': 'synthetic',
  '비타민D': 'synthetic',
  '콜레칼시페롤': 'synthetic',
  '비타민E': 'synthetic',
  '토코페롤': 'synthetic',
  '비타민A': 'synthetic',
  '레티놀': 'synthetic',
  '비타민B1': 'synthetic',
  '티아민': 'synthetic',
  '비타민B2': 'synthetic',
  '리보플라빈': 'synthetic',
  '비타민B6': 'synthetic',
  '피리독신': 'synthetic',
  '비타민B12': 'synthetic',
  '시아노코발라민': 'synthetic',
  '엽산': 'synthetic',
  '폴산': 'synthetic',
  '비오틴': 'synthetic',
  '나이아신': 'synthetic',
  '니코틴산아미드': 'synthetic',
  '판토텐산': 'synthetic',
  '비타민K': 'synthetic',
  '멀티비타민': 'synthetic',
  '종합비타민': 'synthetic',
  
  // 미네랄류 (대부분 정제/합성)
  '칼슘': 'synthetic',
  '마그네슘': 'synthetic',
  '아연': 'synthetic',
  '철분': 'synthetic',
  '셀레늄': 'synthetic',
  '구리': 'synthetic',
  '망간': 'synthetic',
  '크롬': 'synthetic',
  '몰리브덴': 'synthetic',
  '요오드': 'synthetic',
  '칼륨': 'synthetic',
  
  // 아미노산 (대부분 발효 또는 합성)
  '타우린': 'synthetic',
  '아르기닌': 'synthetic',
  '글루타민': 'synthetic',
  '카르니틴': 'synthetic',
  '트립토판': 'synthetic',
  
  // 기타 합성
  '멜라토닌': 'synthetic',
  '글루타치온': 'synthetic',
};

/**
 * 원료명으로 분류 조회
 */
export function getIngredientClassification(ingredientName: string): 'natural' | 'synthetic' | 'mixed' {
  const normalized = ingredientName.toLowerCase().trim();
  
  // 직접 매핑 확인
  for (const [key, value] of Object.entries(INGREDIENT_CLASSIFICATION)) {
    if (normalized.includes(key.toLowerCase())) {
      return value;
    }
  }
  
  // 키워드 기반 분류
  return classifySourceType(ingredientName);
}

/**
 * 제품의 원재료명을 분석하여 전체 sourceType 결정
 */
export function analyzeProductSourceType(
  mainIngredient: string,
  rawMaterials?: string
): 'natural' | 'synthetic' | 'mixed' {
  // 1. 주 성분으로 먼저 분류 시도
  const mainClass = getIngredientClassification(mainIngredient);
  
  // 2. 원재료명이 있으면 추가 분석
  if (rawMaterials) {
    const rawClass = classifySourceType(rawMaterials);
    
    // 주 성분과 원재료 분석 결과가 다르면 mixed
    if (mainClass !== rawClass && mainClass !== 'mixed' && rawClass !== 'mixed') {
      return 'mixed';
    }
    
    // 원재료 분석이 더 상세하면 그것을 사용
    if (rawClass !== 'mixed') {
      return rawClass;
    }
  }
  
  return mainClass;
}

/**
 * API 연결 테스트
 */
export async function testIngredientDBConnection(): Promise<{ success: boolean; message: string; sampleData?: any }> {
  const apiKey = process.env.DATA_GO_KR_API_KEY;
  
  if (!apiKey) {
    return { success: false, message: "DATA_GO_KR_API_KEY가 설정되지 않았습니다." };
  }
  
  try {
    const items = await searchIngredients("", 1, 5);
    
    if (items.length > 0) {
      return {
        success: true,
        message: `영양DB API 연결 성공! ${items.length}개 원료 조회됨`,
        sampleData: items[0],
      };
    }
    
    // 개별인정형 API 시도
    const indvItems = await searchIndividualIngredients(1, 5);
    
    if (indvItems.length > 0) {
      return {
        success: true,
        message: `개별인정형 API 연결 성공! ${indvItems.length}개 원료 조회됨`,
        sampleData: indvItems[0],
      };
    }
    
    return { success: false, message: "API 연결은 성공했으나 데이터가 없습니다." };
  } catch (error) {
    return { success: false, message: `API 연결 실패: ${error}` };
  }
}
