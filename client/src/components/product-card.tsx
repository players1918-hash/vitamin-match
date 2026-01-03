import type { Product } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Heart, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { getBrandInfo } from "@/lib/brand-logos";
import { useFavorites } from "@/hooks/use-favorites";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
  rank?: number;
  featured?: boolean;
  showBreakdown?: boolean;
}

export default function ProductCard({ product, rank, featured = false, showBreakdown = true }: ProductCardProps) {
  const brandInfo = getBrandInfo(product.brand);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { toast } = useToast();
  const isLiked = isFavorite(product.id);

  const handleHeartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const wasLiked = isLiked;
    toggleFavorite(product.id);
    toast({
      title: wasLiked ? "찜 목록에서 삭제됨" : "찜 목록에 추가됨",
      description: wasLiked ? `${product.name}이(가) 찜 목록에서 삭제되었습니다.` : `${product.name}이(가) 찜 목록에 추가되었습니다.`,
      duration: 2000,
    });
  };
  
  return (
    <Link href={`/product/${product.id}`} className="block h-full">
    <div className={cn(
      "group relative overflow-hidden rounded-2xl border bg-card transition-all hover:shadow-lg flex flex-col h-full hover:border-primary/50 cursor-pointer",
      featured ? "border-primary/20 shadow-md ring-1 ring-primary/10" : "border-border"
    )}>
      {/* Rank Badge */}
      {rank && (
        <div className="absolute top-0 left-0 z-10 bg-gradient-to-br from-yellow-300 to-yellow-500 text-yellow-950 font-black px-3 py-1.5 rounded-br-2xl text-lg shadow-sm font-mono">
          {rank}
        </div>
      )}

      <div className="p-4 flex gap-4">
        {/* Image */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 bg-muted rounded-xl overflow-hidden border border-muted-foreground/10">
          <img 
            src={product.image || undefined} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform group-hover:scale-105"
          />
          {product.sourceType === "natural" && (
            <div className="absolute bottom-0 left-0 right-0 bg-green-600/90 text-white text-[10px] text-center py-0.5 font-bold">
              천연유래
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex justify-between items-start gap-2">
            <span className="text-xs text-muted-foreground font-medium truncate flex items-center gap-1.5">
              <span 
                className="inline-flex items-center justify-center w-5 h-5 rounded text-[9px] font-bold flex-shrink-0"
                style={{ backgroundColor: brandInfo.bgColor, color: brandInfo.textColor }}
              >
                {brandInfo.initial}
              </span>
              {product.brand}
            </span>
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn(
                "h-6 w-6 -mr-2 hover:bg-red-50",
                isLiked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
              )}
              onClick={handleHeartClick}
              data-testid={`button-favorite-${product.id}`}
            >
              <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
            </Button>
          </div>
          <h3 className="font-bold text-sm sm:text-base leading-tight text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          <div className="flex items-center gap-1.5 mb-2 flex-wrap">
            {product.badges?.map((badge) => (
              <Badge key={badge} variant="secondary" className="text-[10px] px-1.5 py-0 h-5 font-normal bg-secondary/50 text-secondary-foreground">
                {badge}
              </Badge>
            ))}
          </div>

          <div className="mt-auto">
             <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-foreground">
                {product.price.toLocaleString()}원
              </span>
            </div>
            <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px] font-bold">
                1정당 {Math.round(product.costPerTablet)}원
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Detailed Score Breakdown - The core "Trust" feature */}
      {showBreakdown && (
        <div className="mt-auto border-t bg-muted/30 p-3 space-y-2">
          <div className="flex items-center justify-between mb-1">
             <span className="text-xs font-bold text-foreground">종합 점수</span>
             <span className="text-sm font-black text-primary">{product.scoreTotal}점</span>
          </div>
          
          <div className="grid grid-cols-3 gap-2 text-[10px]">
            <div className="space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>성분(50)</span>
                <span className="font-medium text-foreground">{product.scoreComposition}</span>
              </div>
              <Progress value={(product.scoreComposition / 50) * 100} className="h-1.5 bg-muted" indicatorClassName="bg-green-500" />
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>인증(30)</span>
                <span className="font-medium text-foreground">{product.scoreCertification}</span>
              </div>
              <Progress value={(product.scoreCertification / 30) * 100} className="h-1.5 bg-muted" indicatorClassName="bg-blue-500" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>투명성(20)</span>
                <span className="font-medium text-foreground">{product.scoreReliability}</span>
              </div>
              <Progress value={(product.scoreReliability / 20) * 100} className="h-1.5 bg-muted" indicatorClassName="bg-purple-500" />
            </div>
          </div>
        </div>
      )}
    </div>
    </Link>
  );
}
