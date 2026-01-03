/**
 * 데이터베이스 시딩 스크립트
 * Mock 데이터를 실제 PostgreSQL 데이터베이스에 삽입합니다.
 */

import { storage } from "./storage";
import type { InsertProduct, InsertHealthTip } from "@shared/schema";
import { calculateProductScore, getRecommendedAmount } from "./scoring/score-calculator";

interface ProductInput {
  name: string;
  brand: string;
  price: number;
  image: string;
  category: string;
  subCategory: string;
  totalTablets: number;
  dailyDosage: number;
  mainIngredient: string;
  mainIngredientAmount: string;
  sourceType: 'natural' | 'synthetic' | 'mixed';
  badges: string[];
  description: string;
  rawMaterials?: string;
  originCountry?: string;
}

function createProduct(input: ProductInput): InsertProduct {
  const costPerTablet = Math.round(input.price / input.totalTablets);
  const recommendedAmount = getRecommendedAmount(input.mainIngredient);
  
  const scores = calculateProductScore({
    mainIngredientAmount: input.mainIngredientAmount,
    recommendedAmount,
    sourceType: input.sourceType,
    originCountry: input.originCountry,
    rawMaterials: input.rawMaterials,
    badges: input.badges,
    hasDetailedInfo: true,
    hasManufacturerInfo: true,
    hasCautions: true,
    hasContactInfo: true,
    externalProductId: null,
  });
  
  return {
    name: input.name,
    brand: input.brand,
    price: input.price,
    image: input.image,
    category: input.category,
    subCategory: input.subCategory,
    totalTablets: input.totalTablets,
    dailyDosage: input.dailyDosage,
    mainIngredient: input.mainIngredient,
    mainIngredientAmount: input.mainIngredientAmount,
    sourceType: input.sourceType,
    costPerTablet,
    scoreComposition: scores.composition,
    scoreCertification: scores.certification,
    scoreReliability: scores.transparency,
    scoreTotal: scores.total,
    badges: input.badges,
    description: input.description,
    externalApiSource: "manual",
    externalProductId: null,
  };
}

// Mock 제품 데이터
const MOCK_PRODUCTS: InsertProduct[] = [
  createProduct({
    name: "주영엔에스 뼈엔 엠비피 MBP 130mg",
    brand: "주영엔에스",
    price: 194940,
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80",
    category: "eye",
    subCategory: "관절/뼈",
    totalTablets: 30,
    dailyDosage: 1,
    mainIngredient: "MBP",
    mainIngredientAmount: "130mg",
    sourceType: "natural",
    badges: ["GMP", "건강기능식품", "프리미엄"],
    description: "우유에서 추출한 귀한 성분 MBP로 뼈 건강을 챙기세요.",
    rawMaterials: "우유단백추출물(MBP), 유청단백농축분말, 유기농 코코아",
    originCountry: "뉴질랜드",
  }),
  createProduct({
    name: "이알하나 비타민C 1000",
    brand: "이알하나",
    price: 20880,
    image: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&q=80",
    category: "vitamin",
    subCategory: "비타민C",
    totalTablets: 60,
    dailyDosage: 1,
    mainIngredient: "비타민C",
    mainIngredientAmount: "1000mg",
    sourceType: "synthetic",
    badges: ["가성비", "GMP", "건강기능식품"],
    description: "합리적인 가격의 고함량 비타민C입니다.",
    rawMaterials: "L-아스코르브산, 히드록시프로필메틸셀룰로스, 스테아린산마그네슘",
  }),
  createProduct({
    name: "더파인프리미엄 소나무껍질 추출물",
    brand: "더파인프리미엄",
    price: 45000,
    image: "https://images.unsplash.com/photo-1585435557343-3b092031a831?w=500&q=80",
    category: "eye",
    subCategory: "기타추출물",
    totalTablets: 90,
    dailyDosage: 2,
    mainIngredient: "소나무껍질추출물",
    mainIngredientAmount: "450mg",
    sourceType: "natural",
    badges: ["천연유래", "건강기능식품"],
    description: "항산화에 도움을 줄 수 있는 소나무 껍질 추출물입니다.",
    rawMaterials: "프랑스산 해안송 껍질 추출물, 식물성 캡슐",
    originCountry: "프랑스",
  }),
  createProduct({
    name: "유한양행 유한 백수오 골드",
    brand: "유한양행",
    price: 16760,
    image: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=500&q=80",
    category: "oriental",
    subCategory: "홍삼/한방",
    totalTablets: 60,
    dailyDosage: 2,
    mainIngredient: "백수오",
    mainIngredientAmount: "900mg",
    sourceType: "natural",
    badges: ["건강기능식품", "GMP", "HACCP", "여성건강"],
    description: "여성 갱년기 건강에 도움을 줄 수 있는 백수오 등 복합추출물.",
    rawMaterials: "국내산 백수오 추출물, 당귀 추출물, 속단 추출물",
    originCountry: "한국",
  }),
  createProduct({
    name: "퓨어 알티지 오메가3",
    brand: "닥터스베스트",
    price: 32000,
    image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=500&q=80",
    category: "omega",
    subCategory: "오메가3",
    totalTablets: 60,
    dailyDosage: 1,
    mainIngredient: "오메가3",
    mainIngredientAmount: "1000mg",
    sourceType: "natural",
    badges: ["rTG형", "초임계추출", "건강기능식품", "GMP"],
    description: "순도 높은 rTG형 오메가3로 혈행 개선에 도움을 줍니다.",
    rawMaterials: "정제어유(EPA 500mg, DHA 250mg), 비타민E 혼합농축토코페롤",
    originCountry: "노르웨이",
  }),
  createProduct({
    name: "프리미엄 루테인 지아잔틴",
    brand: "안국건강",
    price: 98000,
    image: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=500&q=80",
    category: "eye",
    subCategory: "루테인",
    totalTablets: 180,
    dailyDosage: 1,
    mainIngredient: "루테인",
    mainIngredientAmount: "20mg",
    sourceType: "natural",
    badges: ["GMP", "프리미엄", "식물성캡슐", "건강기능식품"],
    description: "눈 노화 케어를 위한 루테인 지아잔틴 복합 포뮬러.",
    rawMaterials: "마리골드꽃추출물(루테인, 지아잔틴), 식물성 HPMC캡슐",
    originCountry: "미국",
  }),
  createProduct({
    name: "종근당건강 락토핏 생유산균",
    brand: "종근당건강",
    price: 45000,
    image: "https://images.unsplash.com/photo-1631549916768-4119b4123a21?w=500&q=80",
    category: "omega",
    subCategory: "유산균",
    totalTablets: 60,
    dailyDosage: 1,
    mainIngredient: "프로바이오틱스",
    mainIngredientAmount: "100억CFU",
    sourceType: "natural",
    badges: ["GMP", "건강기능식품", "HACCP", "시험성적서공개"],
    description: "19종 프로바이오틱스로 장 건강을 케어합니다.",
    rawMaterials: "락토바실러스 복합균주, 비피도박테리움, 프락토올리고당",
    originCountry: "덴마크",
  }),
  createProduct({
    name: "뉴트리원 비타민D 5000IU",
    brand: "뉴트리원",
    price: 15000,
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=500&q=80",
    category: "vitamin",
    subCategory: "비타민D",
    totalTablets: 90,
    dailyDosage: 1,
    mainIngredient: "비타민D",
    mainIngredientAmount: "5000IU",
    sourceType: "synthetic",
    badges: ["건강기능식품", "GMP"],
    description: "고함량 비타민D로 뼈 건강과 면역력을 지원합니다.",
    rawMaterials: "콜레칼시페롤, 중쇄지방산트리글리세라이드, 이산화규소",
  }),
  createProduct({
    name: "정관장 홍삼정 에브리타임",
    brand: "정관장",
    price: 120000,
    image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500&q=80",
    category: "oriental",
    subCategory: "홍삼/한방",
    totalTablets: 30,
    dailyDosage: 1,
    mainIngredient: "홍삼",
    mainIngredientAmount: "3000mg",
    sourceType: "natural",
    badges: ["건강기능식품", "GMP", "HACCP", "ISO22000", "프리미엄", "시험성적서공개"],
    description: "6년근 홍삼을 사용한 프리미엄 홍삼 제품입니다.",
    rawMaterials: "6년근 국내산 홍삼농축액, 정제수",
    originCountry: "한국",
  }),
  createProduct({
    name: "네이처메이드 슈퍼 B컴플렉스",
    brand: "네이처메이드",
    price: 25000,
    image: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=500&q=80",
    category: "vitamin",
    subCategory: "비타민B군",
    totalTablets: 120,
    dailyDosage: 1,
    mainIngredient: "비타민B1",
    mainIngredientAmount: "100mg",
    sourceType: "synthetic",
    badges: ["건강기능식품", "GMP", "FDA등록"],
    description: "8가지 비타민B군 복합 포뮬러입니다.",
    rawMaterials: "티아민염산염, 리보플라빈, 니코틴산아미드, 피리독신염산염, 엽산, 시아노코발라민",
    originCountry: "미국",
  }),
];

// Mock 건강 상식 데이터
const MOCK_HEALTH_TIPS: InsertHealthTip[] = [
  {
    title: "비타민D, 햇빛만으로 충분할까요?",
    content: "실내 활동이 많은 현대인은 비타민D 결핍이 쉽습니다. 하루 20분 산책이나 보충제 섭취가 면역력 유지에 필수적입니다.",
    fullContent: `
      <h2>비타민D의 중요성</h2>
      <p>비타민D는 칼슘 흡수와 뼈 건강뿐만 아니라 면역력 강화에도 중요한 역할을 합니다.</p>
      <h3>현대인의 비타민D 결핍 원인</h3>
      <ul>
        <li>실내 활동 증가</li>
        <li>자외선 차단제 사용</li>
        <li>대기 오염</li>
      </ul>
      <h3>권장 섭취 방법</h3>
      <p>하루 20분 이상 햇빛 노출 또는 비타민D 보충제 섭취를 권장합니다.</p>
    `,
    category: "면역력",
    tags: ["비타민D", "햇빛", "면역력", "건강"],
    publishedDate: "2024.03.15",
  },
  {
    title: "합성 비타민 vs 천연 비타민",
    content: "흡수율의 차이는 정말 존재할까요? 식물성 원료에서 추출한 비타민과 화학적 합성 비타민의 진실을 알려드립니다.",
    fullContent: `
      <h2>천연 vs 합성 비타민, 무엇이 다를까?</h2>
      <p>천연 비타민과 합성 비타민의 가장 큰 차이는 원료 출처입니다.</p>
      <h3>천연 비타민</h3>
      <ul>
        <li>식물, 동물성 원료에서 추출</li>
        <li>추가 영양소 함유 가능</li>
        <li>가격이 비교적 높음</li>
      </ul>
      <h3>합성 비타민</h3>
      <ul>
        <li>화학적 공정으로 제조</li>
        <li>순도가 높고 가격이 저렴</li>
        <li>대량 생산 가능</li>
      </ul>
      <h3>결론</h3>
      <p>흡수율 차이는 크지 않으며, 개인의 필요와 예산에 맞게 선택하시면 됩니다.</p>
    `,
    category: "성분상식",
    tags: ["천연", "합성", "비타민", "흡수율"],
    publishedDate: "2024.03.14",
  },
];

/**
 * 데이터 시딩 실행
 */
async function seed() {
  console.log("🌱 데이터베이스 시딩을 시작합니다...");

  try {
    // 제품 데이터 삽입
    console.log("📦 제품 데이터를 삽입합니다...");
    for (const product of MOCK_PRODUCTS) {
      await storage.createProduct(product);
      console.log(`  ✓ ${product.name} 추가 완료`);
    }

    // 건강 상식 데이터 삽입
    console.log("\n💡 건강 상식 데이터를 삽입합니다...");
    for (const tip of MOCK_HEALTH_TIPS) {
      await storage.createHealthTip(tip);
      console.log(`  ✓ ${tip.title} 추가 완료`);
    }

    console.log("\n✅ 모든 시딩이 완료되었습니다!");
    process.exit(0);
  } catch (error) {
    console.error("❌ 시딩 중 오류 발생:", error);
    process.exit(1);
  }
}

// 스크립트 실행
seed();
