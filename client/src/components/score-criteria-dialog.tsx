import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

interface ScoreCriteriaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ScoreCriteriaDialog({ open, onOpenChange }: ScoreCriteriaDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">점수 산정 기준</DialogTitle>
          <DialogDescription>
            VitaminMatch는 공정하고 투명한 기준으로 영양제를 평가합니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-green-600 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-green-500"></span>
                원료·성분 점수 (50점)
              </h3>
              <span className="text-sm text-muted-foreground">50점 만점</span>
            </div>
            <Progress value={100} className="h-2" indicatorClassName="bg-green-500" />
            <ul className="text-sm text-muted-foreground space-y-2 pl-5 list-disc">
              <li>
                <strong className="text-foreground">핵심 성분 함량</strong> (최대 25점)
                <br />
                <span className="text-xs">식약처 권장량 100% 이상: 25점 / 80~99%: 20점 / 50~79%: 15점</span>
              </li>
              <li>
                <strong className="text-foreground">원료 등급 / 원산지</strong> (최대 15점)
                <br />
                <span className="text-xs">천연유래 + 원산지 명시: 15점 / 혼합원료: 10점 / 합성원료: 5점</span>
              </li>
              <li>
                <strong className="text-foreground">첨가물 감점</strong> (기본 10점에서 감점)
                <br />
                <span className="text-xs">이산화규소, 스테아린산마그네슘 등 사용 시 감점</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-blue-600 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                인증 점수 (30점)
              </h3>
              <span className="text-sm text-muted-foreground">30점 만점</span>
            </div>
            <Progress value={100} className="h-2" indicatorClassName="bg-blue-500" />
            <ul className="text-sm text-muted-foreground space-y-2 pl-5 list-disc">
              <li>
                <strong className="text-foreground">필수 인증</strong> (최대 20점)
                <br />
                <span className="text-xs">건강기능식품: 10점 / GMP: 8점 / HACCP: 5점 / ISO: 5점</span>
              </li>
              <li>
                <strong className="text-foreground">추가 신뢰 요소</strong> (최대 10점)
                <br />
                <span className="text-xs">시험성적서 공개: 5점 / 정기 품질검사: 3점 / FDA 등록: 2점</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-purple-600 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-purple-500"></span>
                투명성 점수 (20점)
              </h3>
              <span className="text-sm text-muted-foreground">20점 만점</span>
            </div>
            <Progress value={100} className="h-2" indicatorClassName="bg-purple-500" />
            <ul className="text-sm text-muted-foreground space-y-2 pl-5 list-disc">
              <li>
                <strong className="text-foreground">정보 공개 수준</strong> (최대 10점)
                <br />
                <span className="text-xs">성분 함량 mg단위 공개: 4점 / 원료 출처 명시: 3점 / 제조사 명확: 3점</span>
              </li>
              <li>
                <strong className="text-foreground">소비자 친화성</strong> (최대 10점)
                <br />
                <span className="text-xs">상세 설명 충실: 5점 / 주의사항 명시: 3점 / 문의채널 명확: 2점</span>
              </li>
            </ul>
          </div>

          <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
            <p className="text-sm font-medium text-foreground mb-2">가성비 점수란?</p>
            <p className="text-xs text-muted-foreground">
              <strong>가성비 = (총점 ÷ 100) ÷ 1일 가격</strong>
              <br />
              점수가 높고 가격이 저렴할수록 가성비 점수가 높아집니다.
            </p>
          </div>

          <div className="bg-muted/50 p-4 rounded-xl">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong className="text-foreground">참고사항:</strong> 본 점수는 공개된 정보를 바탕으로 산정되며, 
              실제 제품의 효능이나 품질을 보장하지 않습니다. 브랜드 편파 없이 성분과 인증 정보만으로 평가합니다.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
