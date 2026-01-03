/**
 * API 클라이언트 함수들
 * 백엔드 API와 통신하는 모든 함수가 여기에 정의됩니다.
 */

import type { Product, HealthTip } from "@shared/schema";

const API_BASE = "/api";

const fetchOptions: RequestInit = {
  credentials: 'include',
};

// ============================================
// 제품 API
// ============================================

/**
 * 모든 제품 조회
 */
export async function getAllProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE}/products`, fetchOptions);
  if (!response.ok) throw new Error("제품 목록을 불러오지 못했습니다.");
  return response.json();
}

/**
 * TOP 제품 조회 (가성비 순)
 */
export async function getTopProducts(limit: number = 20): Promise<Product[]> {
  const response = await fetch(`${API_BASE}/products/top?limit=${limit}`, fetchOptions);
  if (!response.ok) throw new Error("TOP 제품을 불러오지 못했습니다.");
  return response.json();
}

/**
 * 제품 검색
 */
export async function searchProducts(query: string): Promise<Product[]> {
  const response = await fetch(`${API_BASE}/products/search?q=${encodeURIComponent(query)}`, fetchOptions);
  if (!response.ok) throw new Error("제품 검색에 실패했습니다.");
  return response.json();
}

/**
 * 카테고리별 제품 조회
 */
export async function getProductsByCategory(category: string, subCategory?: string): Promise<Product[]> {
  const url = subCategory 
    ? `${API_BASE}/products/category/${category}?subCategory=${encodeURIComponent(subCategory)}`
    : `${API_BASE}/products/category/${category}`;
  const response = await fetch(url, fetchOptions);
  if (!response.ok) throw new Error("카테고리별 제품을 불러오지 못했습니다.");
  return response.json();
}

/**
 * 가격대별 제품 조회
 */
export async function getProductsByPriceRange(minPrice: number, maxPrice: number): Promise<Product[]> {
  const response = await fetch(`${API_BASE}/products/price-range?min=${minPrice}&max=${maxPrice}`, fetchOptions);
  if (!response.ok) throw new Error("가격대별 제품을 불러오지 못했습니다.");
  return response.json();
}

/**
 * 제품 상세 조회
 */
export async function getProductById(id: number): Promise<Product> {
  const response = await fetch(`${API_BASE}/products/${id}`, fetchOptions);
  if (!response.ok) throw new Error("제품을 불러오지 못했습니다.");
  return response.json();
}

// ============================================
// 건강 상식 API
// ============================================

/**
 * 모든 건강 상식 조회
 */
export async function getAllHealthTips(): Promise<HealthTip[]> {
  const response = await fetch(`${API_BASE}/health-tips`, fetchOptions);
  if (!response.ok) throw new Error("건강 상식을 불러오지 못했습니다.");
  return response.json();
}

/**
 * 건강 상식 검색
 */
export async function searchHealthTips(query: string): Promise<HealthTip[]> {
  const response = await fetch(`${API_BASE}/health-tips/search?q=${encodeURIComponent(query)}`, fetchOptions);
  if (!response.ok) throw new Error("건강 상식 검색에 실패했습니다.");
  return response.json();
}

/**
 * 건강 상식 상세 조회
 */
export async function getHealthTipById(id: number): Promise<HealthTip> {
  const response = await fetch(`${API_BASE}/health-tips/${id}`, fetchOptions);
  if (!response.ok) throw new Error("건강 상식을 불러오지 못했습니다.");
  return response.json();
}

// ============================================
// 이미지 스캔 API
// ============================================

export interface ScanResult {
  productName: string;
  brand: string;
  ingredients: string[];
  searchKeyword: string;
}

/**
 * 영양제 이미지 스캔
 */
export async function scanProductImage(imageBase64: string): Promise<ScanResult> {
  const response = await fetch(`${API_BASE}/scan-product`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ imageBase64 }),
    credentials: 'include',
  });
  if (!response.ok) throw new Error("이미지 분석에 실패했습니다.");
  return response.json();
}
