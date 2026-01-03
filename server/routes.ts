/**
 * API Routes 정의
 * 모든 API 엔드포인트는 /api 프리픽스로 시작합니다.
 * Zod 스키마로 요청을 검증하고, Storage 인터페이스로 데이터 작업을 수행합니다.
 */

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProductSchema, insertHealthTipSchema, insertUserDiagnosisSchema, insertUserSupplementSchema } from "@shared/schema";
import { ZodError } from "zod";
import { searchNaverShopping, fetchSupplementProducts, convertNaverItemToProduct } from "./external-api/naver-shopping";
import { testMFDSConnection, fetchMFDSProducts, searchMFDSProducts } from "./external-api/mfds-api";
import { 
  testIngredientDBConnection, 
  analyzeProductSourceType, 
  getIngredientClassification,
  INGREDIENT_CLASSIFICATION 
} from "./external-api/ingredient-db";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ==========================================
  // 제품(Products) API
  // ==========================================
  
  /**
   * 모든 제품 조회
   * GET /api/products
   */
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      console.error("제품 조회 실패:", error);
      res.status(500).json({ error: "제품을 불러오는데 실패했습니다." });
    }
  });

  /**
   * TOP 제품 조회 (가성비 순)
   * GET /api/products/top?limit=20
   */
  app.get("/api/products/top", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const products = await storage.getTopProducts(limit);
      res.json(products);
    } catch (error) {
      console.error("TOP 제품 조회 실패:", error);
      res.status(500).json({ error: "TOP 제품을 불러오는데 실패했습니다." });
    }
  });

  /**
   * 제품 검색
   * GET /api/products/search?q=검색어
   */
  app.get("/api/products/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: "검색어를 입력해주세요." });
      }
      const products = await storage.searchProducts(query);
      res.json(products);
    } catch (error) {
      console.error("제품 검색 실패:", error);
      res.status(500).json({ error: "제품 검색에 실패했습니다." });
    }
  });

  /**
   * 카테고리별 제품 조회
   * GET /api/products/category/:category?subCategory=비타민C
   */
  app.get("/api/products/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const subCategory = req.query.subCategory as string | undefined;
      const products = await storage.getProductsByCategory(category, subCategory);
      res.json(products);
    } catch (error) {
      console.error("카테고리별 제품 조회 실패:", error);
      res.status(500).json({ error: "제품을 불러오는데 실패했습니다." });
    }
  });

  /**
   * 가격대별 제품 조회
   * GET /api/products/price-range?min=10000&max=30000
   */
  app.get("/api/products/price-range", async (req, res) => {
    try {
      const minPrice = parseInt(req.query.min as string) || 0;
      const maxPrice = parseInt(req.query.max as string) || 1000000;
      const products = await storage.getProductsByPriceRange(minPrice, maxPrice);
      res.json(products);
    } catch (error) {
      console.error("가격대별 제품 조회 실패:", error);
      res.status(500).json({ error: "제품을 불러오는데 실패했습니다." });
    }
  });

  /**
   * 제품 sourceType 통계
   * GET /api/products/source-stats
   */
  app.get("/api/products/source-stats", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      
      const stats = {
        total: products.length,
        natural: 0,
        synthetic: 0,
        mixed: 0,
        byMainIngredient: {} as Record<string, { count: number; currentType: string; suggestedType: string }>,
      };
      
      for (const product of products) {
        if (product.sourceType === 'natural') stats.natural++;
        else if (product.sourceType === 'synthetic') stats.synthetic++;
        else stats.mixed++;
        
        const ingredient = product.mainIngredient;
        if (!stats.byMainIngredient[ingredient]) {
          stats.byMainIngredient[ingredient] = {
            count: 0,
            currentType: product.sourceType,
            suggestedType: analyzeProductSourceType(ingredient),
          };
        }
        stats.byMainIngredient[ingredient].count++;
      }
      
      res.json(stats);
    } catch (error) {
      console.error("통계 조회 실패:", error);
      res.status(500).json({ error: "통계 조회에 실패했습니다." });
    }
  });

  /**
   * 제품 상세 조회
   * GET /api/products/:id
   * Note: 숫자 ID만 매칭, 다른 경로는 위의 라우트에서 처리
   */
  app.get("/api/products/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "유효하지 않은 제품 ID입니다." });
      }
      const product = await storage.getProductById(id);
      if (!product) {
        return res.status(404).json({ error: "제품을 찾을 수 없습니다." });
      }
      res.json(product);
    } catch (error) {
      console.error("제품 상세 조회 실패:", error);
      res.status(500).json({ error: "제품을 불러오는데 실패했습니다." });
    }
  });

  /**
   * 새 제품 추가
   * POST /api/products
   */
  app.post("/api/products", async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const newProduct = await storage.createProduct(validatedData);
      res.status(201).json(newProduct);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: "입력 데이터가 올바르지 않습니다.", details: error.errors });
      }
      console.error("제품 추가 실패:", error);
      res.status(500).json({ error: "제품을 추가하는데 실패했습니다." });
    }
  });

  // ==========================================
  // 건강 상식(Health Tips) API
  // ==========================================
  
  /**
   * 모든 건강 상식 조회
   * GET /api/health-tips
   */
  app.get("/api/health-tips", async (req, res) => {
    try {
      const tips = await storage.getAllHealthTips();
      res.json(tips);
    } catch (error) {
      console.error("건강 상식 조회 실패:", error);
      res.status(500).json({ error: "건강 상식을 불러오는데 실패했습니다." });
    }
  });

  /**
   * 건강 상식 검색
   * GET /api/health-tips/search?q=검색어
   */
  app.get("/api/health-tips/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: "검색어를 입력해주세요." });
      }
      const tips = await storage.searchHealthTips(query);
      res.json(tips);
    } catch (error) {
      console.error("건강 상식 검색 실패:", error);
      res.status(500).json({ error: "건강 상식 검색에 실패했습니다." });
    }
  });

  /**
   * 건강 상식 상세 조회
   * GET /api/health-tips/:id
   */
  app.get("/api/health-tips/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const tip = await storage.getHealthTipById(id);
      if (!tip) {
        return res.status(404).json({ error: "건강 상식을 찾을 수 없습니다." });
      }
      res.json(tip);
    } catch (error) {
      console.error("건강 상식 상세 조회 실패:", error);
      res.status(500).json({ error: "건강 상식을 불러오는데 실패했습니다." });
    }
  });

  /**
   * 새 건강 상식 추가
   * POST /api/health-tips
   */
  app.post("/api/health-tips", async (req, res) => {
    try {
      const validatedData = insertHealthTipSchema.parse(req.body);
      const newTip = await storage.createHealthTip(validatedData);
      res.status(201).json(newTip);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: "입력 데이터가 올바르지 않습니다.", details: error.errors });
      }
      console.error("건강 상식 추가 실패:", error);
      res.status(500).json({ error: "건강 상식을 추가하는데 실패했습니다." });
    }
  });

  // ==========================================
  // 사용자 진단(User Diagnoses) API
  // ==========================================
  
  /**
   * 진단 결과 저장
   * POST /api/diagnoses
   */
  app.post("/api/diagnoses", async (req, res) => {
    try {
      const validatedData = insertUserDiagnosisSchema.parse(req.body);
      const diagnosis = await storage.saveDiagnosis(validatedData);
      res.status(201).json(diagnosis);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: "입력 데이터가 올바르지 않습니다.", details: error.errors });
      }
      console.error("진단 결과 저장 실패:", error);
      res.status(500).json({ error: "진단 결과를 저장하는데 실패했습니다." });
    }
  });

  /**
   * 세션별 진단 결과 조회
   * GET /api/diagnoses/:sessionId
   */
  app.get("/api/diagnoses/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const diagnoses = await storage.getDiagnosisBySessionId(sessionId);
      res.json(diagnoses);
    } catch (error) {
      console.error("진단 결과 조회 실패:", error);
      res.status(500).json({ error: "진단 결과를 불러오는데 실패했습니다." });
    }
  });

  // ==========================================
  // 사용자 영양제 관리(User Supplements) API
  // ==========================================
  
  /**
   * 사용자 영양제 목록 조회
   * GET /api/user-supplements/:sessionId
   */
  app.get("/api/user-supplements/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const supplements = await storage.getUserSupplements(sessionId);
      res.json(supplements);
    } catch (error) {
      console.error("영양제 목록 조회 실패:", error);
      res.status(500).json({ error: "영양제 목록을 불러오는데 실패했습니다." });
    }
  });

  /**
   * 사용자 영양제 추가
   * POST /api/user-supplements
   */
  app.post("/api/user-supplements", async (req, res) => {
    try {
      const validatedData = insertUserSupplementSchema.parse(req.body);
      const supplement = await storage.addUserSupplement(validatedData);
      res.status(201).json(supplement);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: "입력 데이터가 올바르지 않습니다.", details: error.errors });
      }
      console.error("영양제 추가 실패:", error);
      res.status(500).json({ error: "영양제를 추가하는데 실패했습니다." });
    }
  });

  /**
   * 사용자 영양제 삭제
   * DELETE /api/user-supplements/:id
   */
  app.delete("/api/user-supplements/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteUserSupplement(id);
      if (!deleted) {
        return res.status(404).json({ error: "영양제를 찾을 수 없습니다." });
      }
      res.status(204).send();
    } catch (error) {
      console.error("영양제 삭제 실패:", error);
      res.status(500).json({ error: "영양제를 삭제하는데 실패했습니다." });
    }
  });

  // ==========================================
  // 네이버 쇼핑 API 연동
  // ==========================================
  
  /**
   * 네이버 쇼핑에서 영양제 검색
   * GET /api/naver/search?q=비타민C&count=20
   */
  app.get("/api/naver/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      const count = parseInt(req.query.count as string) || 20;
      
      if (!query) {
        return res.status(400).json({ error: "검색어를 입력해주세요." });
      }
      
      const products = await fetchSupplementProducts(query, count);
      res.json({
        total: products.length,
        products,
      });
    } catch (error) {
      console.error("네이버 검색 실패:", error);
      res.status(500).json({ error: "네이버 검색에 실패했습니다." });
    }
  });

  /**
   * 네이버에서 제품 가져와서 DB에 저장
   * POST /api/naver/import
   * Body: { keyword: "비타민C", count: 20 }
   */
  app.post("/api/naver/import", async (req, res) => {
    try {
      const { keyword, count = 20 } = req.body;
      
      if (!keyword) {
        return res.status(400).json({ error: "검색 키워드를 입력해주세요." });
      }
      
      // 네이버에서 제품 검색
      const naverProducts = await fetchSupplementProducts(keyword, count);
      
      if (naverProducts.length === 0) {
        return res.status(404).json({ error: "검색 결과가 없습니다." });
      }
      
      // DB에 저장
      const savedProducts = [];
      for (const product of naverProducts) {
        try {
          // 중복 체크 (동일 제품명 + 브랜드)
          const existingProducts = await storage.searchProducts(product.name);
          const isDuplicate = existingProducts.some(
            p => p.name === product.name && p.brand === product.brand
          );
          
          if (!isDuplicate) {
            const saved = await storage.createProduct(product);
            savedProducts.push(saved);
          }
        } catch (err) {
          console.error(`제품 저장 실패: ${product.name}`, err);
        }
      }
      
      res.status(201).json({
        message: `${savedProducts.length}개 제품이 저장되었습니다.`,
        imported: savedProducts.length,
        total: naverProducts.length,
        products: savedProducts,
      });
    } catch (error) {
      console.error("제품 가져오기 실패:", error);
      res.status(500).json({ error: "제품을 가져오는데 실패했습니다." });
    }
  });

  /**
   * 여러 키워드로 일괄 제품 가져오기
   * POST /api/naver/bulk-import
   * Body: { keywords: ["비타민C", "오메가3", "루테인"], countPerKeyword: 10 }
   */
  app.post("/api/naver/bulk-import", async (req, res) => {
    try {
      const { keywords, countPerKeyword = 10 } = req.body;
      
      if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
        return res.status(400).json({ error: "키워드 배열을 입력해주세요." });
      }
      
      const results = {
        totalImported: 0,
        totalSearched: 0,
        byKeyword: {} as Record<string, { imported: number; searched: number }>,
      };
      
      for (const keyword of keywords) {
        const naverProducts = await fetchSupplementProducts(keyword, countPerKeyword);
        let importedCount = 0;
        
        for (const product of naverProducts) {
          try {
            const existingProducts = await storage.searchProducts(product.name);
            const isDuplicate = existingProducts.some(
              p => p.name === product.name && p.brand === product.brand
            );
            
            if (!isDuplicate) {
              await storage.createProduct(product);
              importedCount++;
            }
          } catch (err) {
            console.error(`제품 저장 실패: ${product.name}`, err);
          }
        }
        
        results.byKeyword[keyword] = {
          imported: importedCount,
          searched: naverProducts.length,
        };
        results.totalImported += importedCount;
        results.totalSearched += naverProducts.length;
      }
      
      res.status(201).json({
        message: `총 ${results.totalImported}개 제품이 저장되었습니다.`,
        ...results,
      });
    } catch (error) {
      console.error("일괄 가져오기 실패:", error);
      res.status(500).json({ error: "일괄 가져오기에 실패했습니다." });
    }
  });

  // ==========================================
  // 식약처(MFDS) API
  // ==========================================

  /**
   * 식약처 API 연결 테스트
   * GET /api/mfds/test
   */
  app.get("/api/mfds/test", async (req, res) => {
    try {
      const result = await testMFDSConnection();
      res.json(result);
    } catch (error) {
      console.error("식약처 API 테스트 실패:", error);
      res.status(500).json({ success: false, message: "API 테스트에 실패했습니다." });
    }
  });

  /**
   * 식약처 건강기능식품 검색
   * GET /api/mfds/search?q=검색어&page=1&limit=20
   */
  app.get("/api/mfds/search", async (req, res) => {
    try {
      const query = req.query.q as string || "";
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      
      const items = await searchMFDSProducts(query, page, limit);
      res.json({
        query,
        page,
        limit,
        count: items.length,
        items,
      });
    } catch (error) {
      console.error("식약처 검색 실패:", error);
      res.status(500).json({ error: "식약처 검색에 실패했습니다." });
    }
  });

  /**
   * 식약처 데이터를 DB에 저장
   * POST /api/mfds/import
   * Body: { keyword?: string, count?: number }
   */
  app.post("/api/mfds/import", async (req, res) => {
    try {
      const { keyword = "", count = 20 } = req.body;
      
      const mfdsProducts = await fetchMFDSProducts(keyword, count);
      
      if (mfdsProducts.length === 0) {
        return res.status(404).json({ 
          message: "식약처 API에서 제품을 찾을 수 없습니다.",
          hint: "API 키를 확인하거나 다른 검색어를 시도해보세요."
        });
      }
      
      let importedCount = 0;
      const importedProducts = [];
      
      for (const product of mfdsProducts) {
        try {
          // 중복 체크
          const existingProducts = await storage.searchProducts(product.name);
          const isDuplicate = existingProducts.some(
            p => p.name === product.name && p.brand === product.brand
          );
          
          if (!isDuplicate) {
            const saved = await storage.createProduct(product);
            importedProducts.push(saved);
            importedCount++;
          }
        } catch (err) {
          console.error(`제품 저장 실패: ${product.name}`, err);
        }
      }
      
      res.status(201).json({
        message: `${importedCount}개 제품이 저장되었습니다.`,
        searched: mfdsProducts.length,
        imported: importedCount,
        products: importedProducts.slice(0, 5), // 샘플 5개
      });
    } catch (error) {
      console.error("식약처 데이터 가져오기 실패:", error);
      res.status(500).json({ error: "식약처 데이터를 가져오는데 실패했습니다." });
    }
  });

  // ==========================================
  // 원료 분류 (Ingredient Classification) API
  // ==========================================

  /**
   * 원료 분류 DB 테스트
   * GET /api/ingredients/test
   */
  app.get("/api/ingredients/test", async (req, res) => {
    try {
      const result = await testIngredientDBConnection();
      res.json(result);
    } catch (error) {
      console.error("원료 DB 테스트 실패:", error);
      res.status(500).json({ success: false, message: "테스트에 실패했습니다." });
    }
  });

  /**
   * 원료명으로 천연/합성 분류 조회
   * GET /api/ingredients/classify?name=비타민C
   */
  app.get("/api/ingredients/classify", async (req, res) => {
    try {
      const name = req.query.name as string;
      if (!name) {
        return res.status(400).json({ error: "원료명을 입력해주세요." });
      }
      
      const classification = getIngredientClassification(name);
      res.json({
        ingredient: name,
        sourceType: classification,
        sourceTypeKorean: classification === 'natural' ? '천연' : classification === 'synthetic' ? '합성' : '혼합',
      });
    } catch (error) {
      console.error("원료 분류 실패:", error);
      res.status(500).json({ error: "원료 분류에 실패했습니다." });
    }
  });

  /**
   * 전체 원료 분류 목록 조회
   * GET /api/ingredients/list
   */
  app.get("/api/ingredients/list", async (req, res) => {
    try {
      const natural = Object.entries(INGREDIENT_CLASSIFICATION)
        .filter(([_, type]) => type === 'natural')
        .map(([name, _]) => name);
      
      const synthetic = Object.entries(INGREDIENT_CLASSIFICATION)
        .filter(([_, type]) => type === 'synthetic')
        .map(([name, _]) => name);
      
      res.json({
        total: Object.keys(INGREDIENT_CLASSIFICATION).length,
        natural: {
          count: natural.length,
          ingredients: natural,
        },
        synthetic: {
          count: synthetic.length,
          ingredients: synthetic,
        },
      });
    } catch (error) {
      console.error("원료 목록 조회 실패:", error);
      res.status(500).json({ error: "원료 목록 조회에 실패했습니다." });
    }
  });

  /**
   * 기존 제품들의 sourceType 재분류
   * POST /api/products/reclassify
   */
  app.post("/api/products/reclassify", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      let updated = 0;
      const updates: { id: number; name: string; oldType: string; newType: string }[] = [];
      
      for (const product of products) {
        const newSourceType = analyzeProductSourceType(product.mainIngredient);
        
        if (newSourceType !== product.sourceType) {
          // DB에 sourceType 업데이트
          await storage.updateProduct(product.id, { sourceType: newSourceType });
          
          updates.push({
            id: product.id,
            name: product.name,
            oldType: product.sourceType,
            newType: newSourceType,
          });
          updated++;
        }
      }
      
      res.json({
        message: `${products.length}개 제품 중 ${updated}개 제품의 분류가 업데이트되었습니다.`,
        totalProducts: products.length,
        updatedCount: updated,
        sampleUpdates: updates.slice(0, 20),
      });
    } catch (error) {
      console.error("제품 재분류 실패:", error);
      res.status(500).json({ error: "제품 재분류에 실패했습니다." });
    }
  });

  // ==========================================
  // 이미지 스캔 API (OpenAI Vision)
  // ==========================================

  /**
   * 영양제 이미지 분석
   * POST /api/scan-product
   * Body: { imageBase64: "data:image/jpeg;base64,..." }
   */
  app.post("/api/scan-product", async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      
      if (!imageBase64) {
        return res.status(400).json({ error: "이미지가 필요합니다." });
      }

      // OpenAI API 설정 확인
      const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
      const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
      
      if (!baseURL || !apiKey) {
        return res.status(500).json({ error: "OpenAI API 설정이 필요합니다." });
      }

      // Dynamic import for OpenAI
      const { default: OpenAI } = await import("openai");
      
      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      const openai = new OpenAI({
        baseURL,
        apiKey,
      });

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Using gpt-4o for vision capabilities
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `이 영양제 제품 사진을 분석해주세요. 다음 JSON 형식으로 응답해주세요:
{
  "productName": "제품 전체 이름",
  "brand": "브랜드/제조사 이름",
  "ingredients": ["주요 성분1", "주요 성분2", "주요 성분3"],
  "searchKeyword": "검색에 사용할 핵심 키워드 (예: 비타민C, 오메가3 등)"
}

이미지에서 텍스트를 읽어 제품 정보를 추출해주세요. 
- 제품명은 가능한 정확하게 읽어주세요
- 브랜드는 제조사 또는 브랜드명을 넣어주세요
- 성분은 주요 성분 3개 이내로 추출해주세요
- 검색 키워드는 이 제품을 검색할 때 가장 유용한 핵심어 하나를 넣어주세요

영양제가 아닌 경우에도 최대한 정보를 추출하되, searchKeyword에 "영양제"를 포함해주세요.`,
              },
              {
                type: "image_url",
                image_url: {
                  url: imageBase64,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message?.content;
      
      if (!content) {
        return res.status(500).json({ error: "AI 응답을 받지 못했습니다." });
      }

      const result = JSON.parse(content);
      res.json(result);
    } catch (error) {
      console.error("이미지 스캔 실패:", error);
      res.status(500).json({ error: "이미지 분석에 실패했습니다." });
    }
  });

  return httpServer;
}
