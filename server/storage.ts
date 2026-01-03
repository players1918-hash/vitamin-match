/**
 * Storage 인터페이스 및 구현
 * 데이터베이스 CRUD 작업을 처리하는 레이어입니다.
 * Routes에서 직접 DB를 조작하지 않고, 이 Storage를 통해 작업합니다.
 */

import { drizzle } from "drizzle-orm/node-postgres";
import { eq, desc, ilike, and, or, sql } from "drizzle-orm";
import pg from "pg";
import { 
  users, 
  products, 
  healthTips,
  userDiagnoses,
  userSupplements,
  type User, 
  type InsertUser,
  type Product,
  type InsertProduct,
  type HealthTip,
  type InsertHealthTip,
  type UserDiagnosis,
  type InsertUserDiagnosis,
  type UserSupplement,
  type InsertUserSupplement
} from "@shared/schema";

// PostgreSQL 연결 풀 생성
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

// Drizzle ORM 인스턴스
export const db = drizzle(pool);

/**
 * Storage 인터페이스
 * 모든 데이터베이스 작업을 정의합니다.
 */
export interface IStorage {
  // ===== 사용자 관련 =====
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByProviderId(provider: string, providerId: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  
  // ===== 제품 관련 =====
  getAllProducts(): Promise<Product[]>;
  getProductById(id: number): Promise<Product | undefined>;
  getProductsByCategory(category: string, subCategory?: string): Promise<Product[]>;
  getProductsByPriceRange(minPrice: number, maxPrice: number): Promise<Product[]>;
  getTopProducts(limit: number): Promise<Product[]>; // 점수 높은 순
  searchProducts(query: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: number): Promise<boolean>;
  
  // ===== 건강 상식 관련 =====
  getAllHealthTips(): Promise<HealthTip[]>;
  getHealthTipById(id: number): Promise<HealthTip | undefined>;
  searchHealthTips(query: string): Promise<HealthTip[]>;
  createHealthTip(tip: InsertHealthTip): Promise<HealthTip>;
  updateHealthTip(id: number, tip: Partial<InsertHealthTip>): Promise<HealthTip | undefined>;
  deleteHealthTip(id: number): Promise<boolean>;
  
  // ===== 사용자 진단 관련 =====
  saveDiagnosis(diagnosis: InsertUserDiagnosis): Promise<UserDiagnosis>;
  getDiagnosisBySessionId(sessionId: string): Promise<UserDiagnosis[]>;
  
  // ===== 사용자 영양제 관리 =====
  getUserSupplements(sessionId: string): Promise<UserSupplement[]>;
  addUserSupplement(supplement: InsertUserSupplement): Promise<UserSupplement>;
  deleteUserSupplement(id: number): Promise<boolean>;
}

/**
 * PostgreSQL 기반 Storage 구현
 */
export class DatabaseStorage implements IStorage {
  
  // ========================================
  // 사용자 관련 메서드
  // ========================================
  
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByProviderId(provider: string, providerId: string): Promise<User | undefined> {
    const result = await db.select().from(users)
      .where(and(eq(users.provider, provider), eq(users.providerId, providerId)))
      .limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined> {
    const result = await db.update(users)
      .set(user)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  // ========================================
  // 제품 관련 메서드
  // ========================================
  
  /**
   * 모든 제품 조회 (최신순)
   */
  async getAllProducts(): Promise<Product[]> {
    return await db.select().from(products).orderBy(desc(products.createdAt));
  }

  /**
   * ID로 제품 하나 조회
   */
  async getProductById(id: number): Promise<Product | undefined> {
    const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return result[0];
  }

  /**
   * 카테고리별 제품 조회
   * @param category - 대분류 (vitamin, mineral 등)
   * @param subCategory - 소분류 (선택사항)
   */
  async getProductsByCategory(category: string, subCategory?: string): Promise<Product[]> {
    if (subCategory) {
      return await db.select().from(products)
        .where(and(
          eq(products.category, category),
          eq(products.subCategory, subCategory)
        ))
        .orderBy(desc(products.scoreTotal));
    }
    return await db.select().from(products)
      .where(eq(products.category, category))
      .orderBy(desc(products.scoreTotal));
  }

  /**
   * 가격대별 제품 조회
   */
  async getProductsByPriceRange(minPrice: number, maxPrice: number): Promise<Product[]> {
    return await db.select().from(products)
      .where(and(
        sql`${products.price} >= ${minPrice}`,
        sql`${products.price} <= ${maxPrice}`
      ))
      .orderBy(desc(products.scoreTotal));
  }

  /**
   * 가성비 TOP 제품 조회 (점수 높은 순)
   */
  async getTopProducts(limit: number = 20): Promise<Product[]> {
    return await db.select().from(products)
      .orderBy(desc(products.scoreTotal))
      .limit(limit);
  }

  /**
   * 제품 검색 (이름, 브랜드, 성분으로 검색)
   */
  async searchProducts(query: string): Promise<Product[]> {
    const searchPattern = `%${query}%`;
    return await db.select().from(products)
      .where(or(
        ilike(products.name, searchPattern),
        ilike(products.brand, searchPattern),
        ilike(products.mainIngredient, searchPattern)
      ))
      .orderBy(desc(products.scoreTotal));
  }

  /**
   * 새 제품 추가
   */
  async createProduct(product: InsertProduct): Promise<Product> {
    const result = await db.insert(products).values(product).returning();
    return result[0];
  }

  /**
   * 제품 정보 수정
   */
  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const result = await db.update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return result[0];
  }

  /**
   * 제품 삭제
   */
  async deleteProduct(id: number): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  // ========================================
  // 건강 상식 관련 메서드
  // ========================================
  
  /**
   * 모든 건강 상식 조회 (최신순)
   */
  async getAllHealthTips(): Promise<HealthTip[]> {
    return await db.select().from(healthTips).orderBy(desc(healthTips.createdAt));
  }

  /**
   * ID로 건강 상식 하나 조회
   */
  async getHealthTipById(id: number): Promise<HealthTip | undefined> {
    const result = await db.select().from(healthTips).where(eq(healthTips.id, id)).limit(1);
    return result[0];
  }

  /**
   * 건강 상식 검색 (제목, 내용, 태그로 검색)
   */
  async searchHealthTips(query: string): Promise<HealthTip[]> {
    const searchPattern = `%${query}%`;
    return await db.select().from(healthTips)
      .where(or(
        ilike(healthTips.title, searchPattern),
        ilike(healthTips.content, searchPattern)
      ))
      .orderBy(desc(healthTips.createdAt));
  }

  /**
   * 새 건강 상식 추가
   */
  async createHealthTip(tip: InsertHealthTip): Promise<HealthTip> {
    const result = await db.insert(healthTips).values(tip).returning();
    return result[0];
  }

  /**
   * 건강 상식 수정
   */
  async updateHealthTip(id: number, tip: Partial<InsertHealthTip>): Promise<HealthTip | undefined> {
    const result = await db.update(healthTips)
      .set({ ...tip, updatedAt: new Date() })
      .where(eq(healthTips.id, id))
      .returning();
    return result[0];
  }

  /**
   * 건강 상식 삭제
   */
  async deleteHealthTip(id: number): Promise<boolean> {
    const result = await db.delete(healthTips).where(eq(healthTips.id, id)).returning();
    return result.length > 0;
  }

  // ========================================
  // 사용자 진단 관련 메서드
  // ========================================
  
  /**
   * 진단 결과 저장
   */
  async saveDiagnosis(diagnosis: InsertUserDiagnosis): Promise<UserDiagnosis> {
    const result = await db.insert(userDiagnoses).values(diagnosis).returning();
    return result[0];
  }

  /**
   * 세션별 진단 결과 조회
   */
  async getDiagnosisBySessionId(sessionId: string): Promise<UserDiagnosis[]> {
    return await db.select().from(userDiagnoses)
      .where(eq(userDiagnoses.sessionId, sessionId))
      .orderBy(desc(userDiagnoses.createdAt));
  }

  // ========================================
  // 사용자 영양제 관리 메서드
  // ========================================
  
  /**
   * 사용자의 영양제 목록 조회
   */
  async getUserSupplements(sessionId: string): Promise<UserSupplement[]> {
    return await db.select().from(userSupplements)
      .where(eq(userSupplements.sessionId, sessionId))
      .orderBy(desc(userSupplements.createdAt));
  }

  /**
   * 사용자 영양제 추가
   */
  async addUserSupplement(supplement: InsertUserSupplement): Promise<UserSupplement> {
    const result = await db.insert(userSupplements).values(supplement).returning();
    return result[0];
  }

  /**
   * 사용자 영양제 삭제
   */
  async deleteUserSupplement(id: number): Promise<boolean> {
    const result = await db.delete(userSupplements).where(eq(userSupplements.id, id)).returning();
    return result.length > 0;
  }
}

// Storage 인스턴스 생성 및 내보내기
export const storage = new DatabaseStorage();
