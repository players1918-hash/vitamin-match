/**
 * 데이터베이스 스키마 정의 파일
 * Drizzle ORM을 사용하여 PostgreSQL 테이블 구조를 정의합니다.
 * 모든 데이터 모델과 타입이 여기에 정의됩니다.
 */

import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================
// 사용자(Users) 테이블
// 소셜 로그인(네이버, 구글) 지원
// ============================================
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").unique(),
  displayName: text("display_name"),
  profileImage: text("profile_image"),
  provider: text("provider").notNull(), // 'google', 'naver', 'local'
  providerId: text("provider_id"), // OAuth provider's user ID
  username: text("username").unique(),
  password: text("password"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;


// ============================================
// 제품(Products) 테이블
// 영양제 제품의 모든 정보를 저장합니다.
// ============================================
export const products = pgTable("products", {
  id: serial("id").primaryKey(), // 자동 증가 ID
  name: text("name").notNull(), // 제품명
  brand: text("brand").notNull(), // 브랜드/제조사
  price: integer("price").notNull(), // 가격 (원)
  image: text("image"), // 제품 이미지 URL
  category: text("category").notNull(), // 대분류 (vitamin, mineral, omega, eye, oriental)
  subCategory: text("sub_category"), // 소분류 (비타민C, 오메가3 등)
  totalTablets: integer("total_tablets").notNull(), // 총 정 수
  dailyDosage: integer("daily_dosage").notNull(), // 일일 권장 복용량
  mainIngredient: text("main_ingredient").notNull(), // 주요 성분명
  mainIngredientAmount: text("main_ingredient_amount").notNull(), // 주요 성분 함량
  sourceType: text("source_type").notNull(), // 원료 타입: natural(천연), synthetic(합성), mixed(혼합)
  costPerTablet: integer("cost_per_tablet").notNull(), // 1정당 가격 (원)
  
  // 점수 정보 (각각 컬럼으로 분리)
  scoreComposition: integer("score_composition").notNull(), // 성분 점수 (0-50)
  scoreCertification: integer("score_certification").notNull(), // 인증 점수 (0-30)
  scoreReliability: integer("score_reliability").notNull(), // 신뢰도 점수 (0-20)
  scoreTotal: integer("score_total").notNull(), // 총점 (0-100)
  
  badges: text("badges").array(), // 인증 배지 배열 (GMP, 유기농 등)
  description: text("description"), // 제품 설명
  
  // 외부 API 연동 정보 (향후 사용)
  externalApiSource: text("external_api_source"), // 데이터 출처 (naver, amazon, manual 등)
  externalProductId: text("external_product_id"), // 외부 API의 제품 ID
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 제품 삽입용 스키마 (자동 생성 필드 제외)
export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// 제품 타입 정의
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;


// ============================================
// 건강 상식(Health Tips) 테이블
// 매일 업데이트되는 건강 정보 글을 저장합니다.
// ============================================
export const healthTips = pgTable("health_tips", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(), // 제목
  content: text("content").notNull(), // 짧은 요약 내용
  fullContent: text("full_content"), // 전체 상세 내용 (HTML 가능)
  category: text("category").notNull(), // 카테고리 (면역력, 성분상식 등)
  tags: text("tags").array(), // 검색용 태그
  publishedDate: text("published_date").notNull(), // 발행일 (YYYY.MM.DD 형식)
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 건강 상식 삽입용 스키마
export const insertHealthTipSchema = createInsertSchema(healthTips).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertHealthTip = z.infer<typeof insertHealthTipSchema>;
export type HealthTip = typeof healthTips.$inferSelect;


// ============================================
// 사용자 진단 결과(User Diagnoses) 테이블
// 건강 설문 결과를 저장합니다.
// ============================================
export const userDiagnoses = pgTable("user_diagnoses", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(), // 세션 ID (로그인 없이도 사용 가능)
  answers: jsonb("answers").notNull(), // 설문 응답 (JSON 형태)
  results: jsonb("results").notNull(), // 분석 결과 (부족한 영양소 등)
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserDiagnosisSchema = createInsertSchema(userDiagnoses).omit({
  id: true,
  createdAt: true,
});

export type InsertUserDiagnosis = z.infer<typeof insertUserDiagnosisSchema>;
export type UserDiagnosis = typeof userDiagnoses.$inferSelect;


// ============================================
// 사용자 영양제 관리(User Supplements) 테이블
// 사용자가 현재 복용 중인 영양제를 저장합니다.
// ============================================
export const userSupplements = pgTable("user_supplements", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(), // 세션 ID
  productId: integer("product_id").references(() => products.id), // 제품 ID (선택사항)
  productName: text("product_name").notNull(), // 제품명 (직접 입력 가능)
  brand: text("brand"), // 브랜드
  dosage: text("dosage"), // 복용량
  nutrients: jsonb("nutrients"), // 영양소 정보 (JSON)
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSupplementSchema = createInsertSchema(userSupplements).omit({
  id: true,
  createdAt: true,
});

export type InsertUserSupplement = z.infer<typeof insertUserSupplementSchema>;
export type UserSupplement = typeof userSupplements.$inferSelect;
