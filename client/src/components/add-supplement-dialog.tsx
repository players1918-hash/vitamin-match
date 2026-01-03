import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

interface AddSupplementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (supplement: { name: string; brand: string; dosage: string; type: string }) => void;
}

const supplementTypes = [
  { value: "vitamin", label: "비타민" },
  { value: "mineral", label: "미네랄" },
  { value: "omega", label: "오메가" },
  { value: "probiotic", label: "프로바이오틱스" },
  { value: "other", label: "기타" },
];

export default function AddSupplementDialog({ open, onOpenChange, onAdd }: AddSupplementDialogProps) {
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [dosage, setDosage] = useState("");
  const [type, setType] = useState("vitamin");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd({ name, brand, dosage, type });
      setName("");
      setBrand("");
      setDosage("");
      setType("vitamin");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>영양제 추가</DialogTitle>
          <DialogDescription>
            현재 섭취 중인 영양제 정보를 입력해주세요.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">제품명 *</Label>
            <Input
              id="name"
              placeholder="예: 종합비타민"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              data-testid="input-supplement-name"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="brand">브랜드</Label>
            <Input
              id="brand"
              placeholder="예: 뉴트리원"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              data-testid="input-supplement-brand"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dosage">함량/복용량</Label>
              <Input
                id="dosage"
                placeholder="예: 1000mg"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                data-testid="input-supplement-dosage"
              />
            </div>

            <div className="space-y-2">
              <Label>제품 유형</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger data-testid="select-supplement-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {supplementTypes.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-add-supplement"
            >
              취소
            </Button>
            <Button type="submit" className="flex-1" data-testid="button-submit-add-supplement">
              추가하기
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
