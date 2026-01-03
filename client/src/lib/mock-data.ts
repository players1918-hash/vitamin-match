export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  category: string;
  subCategory: string; // Added sub-category
  totalTablets: number;
  dailyDosage: number;
  mainIngredient: string;
  mainIngredientAmount: string;
  sourceType: "natural" | "synthetic" | "mixed"; // Natural vs Synthetic
  costPerTablet: number;
  score: {
    total: number;
    composition: number; // 50 pts (Ingredients)
    certification: number; // 30 pts (GMP etc)
    reliability: number; // 20 pts (Brand transparency)
  };
  badges: string[];
  description: string;
}

export const HEALTH_TIPS = [
  {
    id: 1,
    title: "비타민D, 햇빛만으로 충분할까요?",
    content: "실내 활동이 많은 현대인은 비타민D 결핍이 쉽습니다. 하루 20분 산책이나 보충제 섭취가 면역력 유지에 필수적입니다.",
    category: "면역력",
    date: "2024.03.15"
  },
  {
    id: 2,
    title: "합성 비타민 vs 천연 비타민",
    content: "흡수율의 차이는 정말 존재할까요? 식물성 원료에서 추출한 비타민과 화학적 합성 비타민의 진실을 알려드립니다.",
    category: "성분상식",
    date: "2024.03.14"
  }
];

export const CATEGORIES = [
  { id: "vitamin", name: "비타민", icon: "Pill", subCategories: ["종합비타민", "비타민C", "비타민D", "비타민B군"] },
  { id: "mineral", name: "미네랄", icon: "Zap", subCategories: ["칼슘", "마그네슘", "아연", "철분"] },
  { id: "omega", name: "오메가/장건강", icon: "Fish", subCategories: ["오메가3", "유산균", "프로바이오틱스"] },
  { id: "eye", name: "눈/관절/간", icon: "Eye", subCategories: ["루테인", "MSM", "밀크씨슬"] },
  { id: "oriental", name: "한방/기타", icon: "Leaf", subCategories: ["홍삼", "녹용", "기타추출물"] },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "1",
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
    costPerTablet: 6498,
    score: {
      total: 92,
      composition: 48,
      certification: 28,
      reliability: 16
    },
    badges: ["GMP", "건강기능식품", "프리미엄"],
    description: "우유에서 추출한 귀한 성분 MBP로 뼈 건강을 챙기세요."
  },
  {
    id: "2",
    name: "이알하나 비타민C 1000",
    brand: "이알하나",
    price: 20880,
    image: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&q=80",
    category: "vitamin",
    subCategory: "비타민C",
    totalTablets: 60,
    dailyDosage: 1,
    mainIngredient: "Vitamin C",
    mainIngredientAmount: "1000mg",
    sourceType: "mixed",
    costPerTablet: 348,
    score: {
      total: 88,
      composition: 42,
      certification: 28,
      reliability: 18
    },
    badges: ["가성비", "GMP"],
    description: "합리적인 가격의 고함량 비타민C입니다."
  },
  {
    id: "3",
    name: "더파인프리미엄 소나무껍질 추출물",
    brand: "더파인프리미엄",
    price: 45000,
    image: "https://images.unsplash.com/photo-1585435557343-3b092031a831?w=500&q=80",
    category: "eye",
    subCategory: "기타추출물",
    totalTablets: 90,
    dailyDosage: 2,
    mainIngredient: "Pine Bark",
    mainIngredientAmount: "450mg",
    sourceType: "natural",
    costPerTablet: 500,
    score: {
      total: 85,
      composition: 40,
      certification: 25,
      reliability: 20
    },
    badges: ["천연유래"],
    description: "항산화에 도움을 줄 수 있는 소나무 껍질 추출물입니다."
  },
  {
    id: "4",
    name: "유한양행 유한 백수오 골드",
    brand: "유한양행",
    price: 16760,
    image: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=500&q=80",
    category: "oriental",
    subCategory: "홍삼/한방",
    totalTablets: 60,
    dailyDosage: 2,
    mainIngredient: "Backsuo",
    mainIngredientAmount: "900mg",
    sourceType: "natural",
    costPerTablet: 279,
    score: {
      total: 94,
      composition: 46,
      certification: 30,
      reliability: 18
    },
    badges: ["건강기능식품", "GMP", "여성건강"],
    description: "여성 갱년기 건강에 도움을 줄 수 있는 백수오 등 복합추출물."
  },
  {
    id: "5",
    name: "퓨어 알티지 오메가3",
    brand: "닥터스베스트",
    price: 32000,
    image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=500&q=80",
    category: "omega",
    subCategory: "오메가3",
    totalTablets: 60,
    dailyDosage: 1,
    mainIngredient: "Omega-3",
    mainIngredientAmount: "1000mg",
    sourceType: "natural",
    costPerTablet: 533,
    score: {
      total: 90,
      composition: 45,
      certification: 28,
      reliability: 17
    },
    badges: ["rTG형", "초임계추출"],
    description: "순도 높은 rTG형 오메가3로 혈행 개선에 도움을 줍니다."
  },
  {
    id: "6",
    name: "프리미엄 루테인 지아잔틴",
    brand: "안국건강",
    price: 98000,
    image: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=500&q=80",
    category: "eye",
    subCategory: "루테인",
    totalTablets: 180,
    dailyDosage: 1,
    mainIngredient: "Lutein",
    mainIngredientAmount: "20mg",
    sourceType: "natural",
    costPerTablet: 544,
    score: {
      total: 96,
      composition: 49,
      certification: 29,
      reliability: 18
    },
    badges: ["GMP", "프리미엄", "식물성캡슐"],
    description: "눈 노화 케어를 위한 루테인 지아잔틴 복합 포뮬러."
  }
];
