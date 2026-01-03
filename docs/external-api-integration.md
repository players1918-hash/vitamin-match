# 외부 API 통합 가이드

비타민 매치 애플리케이션은 현재 수동으로 입력된 제품 데이터를 사용하고 있습니다.
향후 외부 API와 연동하여 실시간 제품 정보를 가져올 수 있습니다.

## 현재 상태

✅ **완료된 항목:**
- PostgreSQL 데이터베이스 구축
- 제품 및 건강 상식 저장을 위한 스키마 설계
- REST API 엔드포인트 구현 (/api/products, /api/health-tips 등)
- 프론트엔드와 백엔드 연동 완료
- 데이터 시딩 스크립트 (`tsx server/seed.ts`)

## 외부 API 통합 옵션

### 1. 네이버 쇼핑 API

**개요:** 네이버 쇼핑에서 제공하는 공식 API로, 한국 제품 정보를 검색할 수 있습니다.

**신청 방법:**
1. [네이버 개발자 센터](https://developers.naver.com/main/) 회원가입
2. 애플리케이션 등록 및 Client ID, Client Secret 발급
3. 쇼핑 API 사용 신청

**API 엔드포인트:**
```
GET https://openapi.naver.com/v1/search/shop.json
```

**필요 헤더:**
```
X-Naver-Client-Id: {Client ID}
X-Naver-Client-Secret: {Client Secret}
```

**장점:**
- 한국 시장 제품 정보 풍부
- 가격, 이미지, 브랜드 정보 제공
- 무료 사용 가능 (일일 25,000건 요청)

**단점:**
- 상세 성분 정보는 제공하지 않음
- 별도의 성분 분석 필요
- 승인 필요

**예상 연동 작업:**
- API 키 환경 변수 저장
- 검색 및 제품 가져오기 함수 구현
- 제품 정보를 DB 스키마에 맞게 변환
- 성분 정보는 별도 크롤링 또는 수동 입력

---

### 2. 아마존 Product Advertising API

**개요:** 아마존에서 제공하는 제품 정보 API (해외 직구 제품용)

**신청 방법:**
1. [Amazon Associates](https://affiliate-program.amazon.com/) 가입
2. Product Advertising API 액세스 신청
3. Access Key와 Secret Key 발급

**API 엔드포인트:**
```
https://webservices.amazon.com/paapi5/
```

**장점:**
- 해외 영양제 정보 풍부
- 리뷰 및 평점 데이터 제공
- 제품 상세 설명 포함

**단점:**
- 승인 절차가 까다로움 (일정 매출 필요)
- 한국어 정보 부족
- API 호출 제한 엄격

**예상 연동 작업:**
- API 인증 구현 (HMAC 서명 필요)
- 제품 검색 및 상세 정보 가져오기
- 한국어 번역 필요 (Google Translate API 등)
- 가격 환율 변환

---

### 3. 식품의약품안전처 공공데이터 API

**개요:** 한국 식약처에서 제공하는 건강기능식품 정보 API

**신청 방법:**
1. [공공데이터포털](https://www.data.go.kr/) 회원가입
2. "건강기능식품 인증정보" 검색 및 활용신청
3. API 키 발급 (일반 인증키)

**API 엔드포인트:**
```
http://openapi.foodsafetykorea.go.kr/api/{API_KEY}/C002/json/1/100
```

**제공 정보:**
- 제품명, 제조사, 기능성 내용
- 원료명 및 함량
- 인증 번호, 유효 기간
- 섭취량, 주의사항

**장점:**
- **공식 인증 정보 제공**
- 성분 정보 및 함량 데이터 포함
- 무료 사용
- 신뢰도 높은 데이터

**단점:**
- 등록된 제품만 조회 가능
- 가격 정보 없음
- API 응답 속도 느림

**예상 연동 작업:**
- API 키 환경 변수 저장
- 제품 인증 정보 가져오기
- 성분 자동 점수화 로직 구현
- 정기적인 데이터 동기화 스케줄링

---

### 4. iHerb API (비공식)

**개요:** iHerb는 공식 API를 제공하지 않지만, 웹 스크래핑 또는 제휴 링크를 통해 제품 정보를 가져올 수 있습니다.

**방법:**
- 제휴 프로그램 가입
- 제품 카탈로그 CSV 다운로드
- 웹 스크래핑 (법적 검토 필요)

**장점:**
- 해외 직구 영양제 정보 풍부
- 한국어 지원
- 가격 및 할인 정보 제공

**단점:**
- 공식 API 없음 (스크래핑 시 이용약관 위반 가능)
- 데이터 신뢰성 보장 어려움

---

## 권장 통합 전략

### 단계 1: 식약처 API 연동 (최우선)
- 한국 제품의 **공식 인증 정보** 확보
- 성분 정보 기반 자동 점수화 시스템 구축
- 인증 배지 (GMP, 건강기능식품 등) 자동 부여

### 단계 2: 네이버 쇼핑 API 연동
- 제품 가격 및 이미지 정보 보완
- 실시간 가격 비교 기능 추가
- 제품 검색 기능 강화

### 단계 3: 아마존 API 연동 (선택사항)
- 해외 직구 제품 정보 추가
- 글로벌 제품 비교 기능

---

## 구현 예시 (식약처 API)

### 1. API 키 설정
```typescript
// .env 파일에 추가
FOOD_SAFETY_API_KEY=your_api_key_here
```

### 2. API 호출 함수
```typescript
// server/external-api/food-safety.ts
export async function fetchHealthFunctionalFoods(productName: string) {
  const API_KEY = process.env.FOOD_SAFETY_API_KEY;
  const url = `http://openapi.foodsafetykorea.go.kr/api/${API_KEY}/C002/json/1/100/PRDLST_NM=${encodeURIComponent(productName)}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  return data.C002.row; // 제품 목록 반환
}
```

### 3. 데이터 변환 및 저장
```typescript
// server/services/product-import.ts
import { storage } from "../storage";

export async function importProductFromFoodSafety(productName: string) {
  const apiData = await fetchHealthFunctionalFoods(productName);
  
  for (const item of apiData) {
    const product = {
      name: item.PRDLST_NM, // 제품명
      brand: item.BSSH_NM, // 업체명
      mainIngredient: item.RAWMTRL_NM, // 원료명
      mainIngredientAmount: item.SERVING_SIZE, // 섭취량
      badges: [item.PRMS_DT ? "건강기능식품" : ""],
      // 성분 분석 및 점수화
      scoreComposition: calculateCompositionScore(item),
      scoreCertification: 30, // 식약처 인증이므로 만점
      scoreReliability: calculateReliabilityScore(item.BSSH_NM),
      scoreTotal: 0, // 계산 후 입력
      // 기타 필드...
    };
    
    await storage.createProduct(product);
  }
}
```

---

## 다음 단계

1. **API 키 발급:**
   - 식약처 공공데이터포털에서 API 키 발급
   - 네이버 개발자 센터에서 Client ID/Secret 발급

2. **환경 변수 설정:**
   ```
   FOOD_SAFETY_API_KEY=your_key
   NAVER_CLIENT_ID=your_id
   NAVER_CLIENT_SECRET=your_secret
   ```

3. **API 연동 코드 작성:**
   - `server/external-api/` 디렉토리 생성
   - 각 API별 호출 함수 구현

4. **데이터 동기화 스케줄러 구축:**
   - 주기적으로 신제품 정보 가져오기
   - 가격 업데이트

5. **성분 분석 AI 통합 (향후):**
   - OpenAI GPT API 활용하여 제품 라벨 이미지 분석
   - 천연/합성 성분 자동 구분

---

## 법적 고려사항

- **API 이용약관 준수:** 각 API의 사용 제한 및 조건 확인
- **저작권 준수:** 제품 이미지 및 설명의 저작권 확인
- **개인정보 보호:** 사용자 건강 정보 처리 시 개인정보보호법 준수
- **광고 표시:** 제휴 링크 사용 시 명시적 표시 필요

---

## 문의

API 통합에 대한 추가 질문이나 지원이 필요하시면 프로젝트 관리자에게 문의하세요.
