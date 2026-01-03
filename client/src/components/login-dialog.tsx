import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function LoginDialog({ open, onOpenChange }: LoginDialogProps) {
  const handleGoogleLogin = () => {
    window.location.href = "/api/auth/google";
  };

  const handleNaverLogin = () => {
    window.location.href = "/api/auth/naver";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-xl">로그인</DialogTitle>
          <DialogDescription>
            VitaminMatch에 로그인하여 찜 목록과 맞춤 추천을 저장하세요.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <Button
            type="button"
            variant="outline"
            className="w-full h-12 flex items-center justify-center gap-3 border-2 hover:bg-gray-50"
            onClick={handleGoogleLogin}
            data-testid="button-google-login"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="font-medium">Google로 로그인</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full h-12 flex items-center justify-center gap-3 border-2 hover:bg-[#03C75A]/5 border-[#03C75A]/30"
            onClick={handleNaverLogin}
            data-testid="button-naver-login"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#03C75A"
                d="M16.273 12.845L7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727v12.845z"
              />
            </svg>
            <span className="font-medium text-[#03C75A]">네이버로 로그인</span>
          </Button>
        </div>

        <div className="mt-6">
          <Separator className="my-4" />
          <p className="text-xs text-center text-muted-foreground">
            로그인 시{" "}
            <span className="text-primary cursor-pointer hover:underline">이용약관</span>
            {" "}및{" "}
            <span className="text-primary cursor-pointer hover:underline">개인정보처리방침</span>
            에 동의하게 됩니다.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
