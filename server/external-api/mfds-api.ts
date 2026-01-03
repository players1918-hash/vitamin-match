/**
 * 식약처(MFDS) 건강기능식품 API 연동 모듈
 * 공공데이터포털 건강기능식품 정보를 조회합니다.
 */

// 식약처 API 응답 타입 정의
interface MFDSItem {
  PRDLST_NM?: string;          // 제품명
  BSSH_NM?: string;            // 업소명 (제조사)
  PRMISN_DT?: string;          // 허가일자
  POG_DAYCNT?: string;         // 유통기한
  DISPOS?: string;             // 성상
  NTK_MTHD?: string;           // 섭취방법
  PRIMARY_FNCLTY?: string;     // 주된 기능성
  IFTKN_ATNT_MATR_CN?: string; // 섭취시 주의사항
  CSTDY_MTHD?: string;         // 보관방법
  STDR_STND?: string;          // 기준 및 규격
  PRMS_DT?: string;            // 등록일자
  LCNS_NO?: string;            // 품목제조번호
  RAWMTRL_NM?: string;         // 원재료명
  INDIV_RAWMTRL_NM?: string;   // 기능성 원료
  FRMLC_MTRQLT?: string;       // 기능성 내용
  CRET_DTM?: string;           // 생성일시
  LAST_UPDT_DTM?: string;      // 수정일시
}

interface MFDSResponse {
  header?: {
    resultCode: string;
    resultMsg: string;
  };
  body?: {
    pageNo: number;
    totalCount: number;
    numOfRows: number;
    items: MFDSItem[];
  };
  // 다른 API 응답 형식
  C003?: {
    total_count?: string;
    row?: MFDSItem[];
  };
}

// 카테고리 매핑 함수
function mapToCategory(item: MFDSItem): string {
  const name = item.PRDLST_NM?.toLowerCase() || "";
  const functionality = item.PRIMARY_FNCLTY?.toLowerCase() || "";
  const rawMaterial = item.RAWMTRL_NM?.toLowerCase() || "";

  if (name.includes("비타민") || rawMaterial.includes("비타민")) {
    return "vitamin";
  }
  if (name.includes("오메가") || name.includes("유산균") || name.includes("프로바이오틱") || rawMaterial.includes("유산균")) {
    return "omega";
  }
  if (name.includes("루테인") || functionality.includes("눈") || functionality.includes("관절") || functionality.includes("간")) {
    return "eye";
  }
  if (name.includes("칼슘") || name.includes("마그네슘") || name.includes("아연") || name.includes("철분")) {
    return "mineral";
  }
  if (name.includes("홍삼") || name.includes("인삼") || rawMaterial.includes("홍삼")) {
    return "oriental";
  }
  return "vitamin";
}

// 소분류 추출 함수
function extractSubCategory(item: MFDSItem): string {
  const name = item.PRDLST_NM?.toLowerCase() || "";
  const rawMaterial = item.RAWMTRL_NM?.toLowerCase() || "";
  
  if (name.includes("비타민c") || rawMaterial.includes("비타민c")) return "비타민C";
  if (name.includes("비타민d") || rawMaterial.includes("비타민d")) return "비타민D";
  if (name.includes("비타민b") || rawMaterial.includes("비타민b")) return "비타민B군";
  if (name.includes("종합비타민") || name.includes("멀티비타민")) return "종합비타민";
  if (name.includes("오메가3") || rawMaterial.includes("오메가")) return "오메가3";
  if (name.includes("유산균") || name.includes("프로바이오틱")) return "유산균";
  if (name.includes("루테인")) return "루테인";
  if (name.includes("밀크씨슬")) return "밀크씨슬";
  if (name.includes("칼슘")) return "칼슘";
  if (name.includes("마그네슘")) return "마그네슘";
  if (name.includes("홍삼")) return "홍삼";
  if (name.includes("콜라겐")) return "콜라겐";
  if (name.includes("코엔자임") || name.includes("coq10")) return "코엔자임Q10";
  
  return "건강기능식품";
}

// 점수 계산 함수
function calculateScores(item: MFDSItem): { composition: number; certification: number; reliability: number; total: number } {
  let composition = 40;
  let certification = 25;
  let reliability = 15;
  
  // 기능성 원료가 명시되어 있으면 점수 추가
  if (item.INDIV_RAWMTRL_NM && item.INDIV_RAWMTRL_NM.length > 10) {
    composition += 5;
  }
  
  // 기준규격이 상세하면 인증 점수 추가
  if (item.STDR_STND && item.STDR_STND.length > 50) {
    certification += 5;
  }
  
  // 식약처 허가제품은 기본적으로 신뢰도 높음
  reliability += 3;
  
  const total = composition + certification + reliability;
  
  return {
    composition: Math.min(composition, 50),
    certification: Math.min(certification, 30),
    reliability: Math.min(reliability, 20),
    total: Math.min(total, 100),
  };
}

// 배지 추출 함수
function extractBadges(item: MFDSItem): string[] {
  const badges: string[] = ["건강기능식품"]; // 식약처 등록 제품은 기본적으로 건강기능식품
  const name = item.PRDLST_NM?.toLowerCase() || "";
  const rawMaterial = item.RAWMTRL_NM?.toLowerCase() || "";
  
  if (name.includes("프리미엄") || name.includes("골드")) badges.push("프리미엄");
  if (rawMaterial.includes("식물성") || name.includes("식물성")) badges.push("식물성");
  if (name.includes("유기농")) badges.push("유기농");
  
  return badges;
}

/**
 * 식약처 건강기능식품 API 검색
 * @param query 검색어 (제품명)
 * @param pageNo 페이지 번호
 * @param numOfRows 한 페이지당 결과 수
 */
export async function searchMFDSProducts(
  query: string = "",
  pageNo: number = 1,
  numOfRows: number = 20
): Promise<MFDSItem[]> {
  const apiKey = process.env.DATA_GO_KR_API_KEY;
  
  if (!apiKey) {
    console.error("공공데이터포털 API 키(DATA_GO_KR_API_KEY)가 설정되지 않았습니다.");
    return [];
  }
  
  try {
    // 공공데이터포털 건강기능식품 정보 API
    const baseUrl = "http://apis.data.go.kr/1471000/HtfsTrgetInfoService02/getHtfsInfoList02";
    
    const params = new URLSearchParams({
      serviceKey: apiKey,
      pageNo: pageNo.toString(),
      numOfRows: numOfRows.toString(),
      type: "json",
    });
    
    if (query) {
      params.append("prdlstNm", query);
    }
    
    const url = `${baseUrl}?${params.toString()}`;
    console.log(`식약처 API 호출: ${query || "전체"} (페이지 ${pageNo})`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`식약처 API 오류: ${response.status} ${response.statusText}`);
      return [];
    }
    
    const text = await response.text();
    
    // JSON 파싱 시도
    try {
      const data = JSON.parse(text) as MFDSResponse;
      
      // 응답 구조에 따라 items 추출
      if (data.body?.items) {
        return Array.isArray(data.body.items) ? data.body.items : [data.body.items];
      }
      
      // 다른 응답 형식 (식품안전나라 형식)
      if (data.C003?.row) {
        return data.C003.row;
      }
      
      console.log("식약처 API 응답에 items가 없습니다:", JSON.stringify(data).slice(0, 500));
      return [];
    } catch (parseError) {
      console.error("JSON 파싱 오류:", parseError);
      console.log("응답 내용:", text.slice(0, 500));
      return [];
    }
  } catch (error) {
    console.error("식약처 API 호출 실패:", error);
    return [];
  }
}

/**
 * 식품안전나라 건강기능식품 API (대안 엔드포인트)
 */
export async function searchFoodSafetyKorea(
  query: string = "",
  pageNo: number = 1,
  numOfRows: number = 20
): Promise<MFDSItem[]> {
  const apiKey = process.env.MFDS_API_KEY;
  
  if (!apiKey) {
    console.error("식약처 API 키가 설정되지 않았습니다.");
    return [];
  }
  
  try {
    // 식품안전나라 건강기능식품 공전 API
    const baseUrl = "http://openapi.foodsafetykorea.go.kr/api";
    const url = `${baseUrl}/${apiKey}/C003/json/${(pageNo - 1) * numOfRows + 1}/${pageNo * numOfRows}`;
    
    console.log(`식품안전나라 API 호출: 페이지 ${pageNo}`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`식품안전나라 API 오류: ${response.status}`);
      return [];
    }
    
    const data = await response.json() as MFDSResponse;
    
    if (data.C003?.row) {
      let items = data.C003.row;
      
      // 검색어가 있으면 필터링
      if (query) {
        items = items.filter(item => 
          item.PRDLST_NM?.toLowerCase().includes(query.toLowerCase()) ||
          item.BSSH_NM?.toLowerCase().includes(query.toLowerCase())
        );
      }
      
      return items;
    }
    
    return [];
  } catch (error) {
    console.error("식품안전나라 API 호출 실패:", error);
    return [];
  }
}

/**
 * 식약처 제품을 DB 형식으로 변환
 */
export function convertMFDSItemToProduct(item: MFDSItem) {
  const scores = calculateScores(item);
  const badges = extractBadges(item);
  
  const name = item.PRDLST_NM || "제품명 없음";
  const brand = item.BSSH_NM || "미확인";
  
  // 기본 가격 추정 (실제 가격 정보 없음)
  const estimatedPrice = 30000;
  const estimatedTablets = 60;
  const costPerTablet = Math.round(estimatedPrice / estimatedTablets);
  
  return {
    name,
    brand,
    price: estimatedPrice,
    image: null,
    category: mapToCategory(item),
    subCategory: extractSubCategory(item),
    totalTablets: estimatedTablets,
    dailyDosage: 1,
    mainIngredient: item.INDIV_RAWMTRL_NM?.split(",")[0] || extractSubCategory(item),
    mainIngredientAmount: "정보없음",
    sourceType: "mixed" as const,
    costPerTablet,
    scoreComposition: scores.composition,
    scoreCertification: scores.certification,
    scoreReliability: scores.reliability,
    scoreTotal: scores.total,
    badges,
    description: item.PRIMARY_FNCLTY || `${brand}에서 제조한 ${name}입니다. ${item.NTK_MTHD || ""}`,
    externalApiSource: "mfds" as const,
    externalProductId: item.LCNS_NO || null,
    // 추가 정보
    intakeMethod: item.NTK_MTHD || null,
    caution: item.IFTKN_ATNT_MATR_CN || null,
    storageMethod: item.CSTDY_MTHD || null,
    functionality: item.PRIMARY_FNCLTY || null,
    rawMaterials: item.RAWMTRL_NM || null,
  };
}

/**
 * 식약처 건강기능식품 검색 및 변환
 */
export async function fetchMFDSProducts(keyword: string = "", count: number = 20) {
  // 먼저 공공데이터포털 API 시도
  let items = await searchMFDSProducts(keyword, 1, count);
  
  // 결과가 없으면 식품안전나라 API 시도
  if (items.length === 0) {
    console.log("공공데이터포털 API 결과 없음, 식품안전나라 API 시도...");
    items = await searchFoodSafetyKorea(keyword, 1, count);
  }
  
  return items.map(convertMFDSItemToProduct);
}

/**
 * API 연결 테스트
 */
export async function testMFDSConnection(): Promise<{ success: boolean; message: string; sampleData?: any }> {
  const dataGoKrKey = process.env.DATA_GO_KR_API_KEY;
  const mfdsKey = process.env.MFDS_API_KEY;
  
  if (!dataGoKrKey && !mfdsKey) {
    return { success: false, message: "API 키가 설정되지 않았습니다. DATA_GO_KR_API_KEY 또는 MFDS_API_KEY를 설정해주세요." };
  }
  
  try {
    const items = await searchMFDSProducts("", 1, 5);
    
    if (items.length > 0) {
      return {
        success: true,
        message: `식약처 API 연결 성공! ${items.length}개 제품 조회됨`,
        sampleData: items[0],
      };
    }
    
    // 대안 API 시도
    const foodSafetyItems = await searchFoodSafetyKorea("", 1, 5);
    
    if (foodSafetyItems.length > 0) {
      return {
        success: true,
        message: `식품안전나라 API 연결 성공! ${foodSafetyItems.length}개 제품 조회됨`,
        sampleData: foodSafetyItems[0],
      };
    }
    
    return { success: false, message: "API 연결은 성공했으나 데이터가 없습니다." };
  } catch (error) {
    return { success: false, message: `API 연결 실패: ${error}` };
  }
}
