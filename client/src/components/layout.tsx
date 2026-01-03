import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, Trophy, Search, Menu, X, ClipboardList, Camera, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import LoginDialog from "@/components/login-dialog";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const { user, isLoggedIn, logout } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("login") === "success") {
      toast({
        title: "로그인 성공",
        description: "환영합니다!",
        duration: 3000,
      });
      window.history.replaceState({}, "", window.location.pathname);
    }
    const error = urlParams.get("error");
    if (error) {
      const message = urlParams.get("message") || urlParams.get("detail");
      let errorDescription = "다시 시도해주세요.";
      
      if (error === "google_denied") {
        errorDescription = message ? decodeURIComponent(message) : "Google 로그인이 거부되었습니다.";
      } else if (error === "google_token_failed") {
        errorDescription = "Google 인증 토큰 발급에 실패했습니다. Google Cloud Console 설정을 확인해주세요.";
      } else if (error === "invalid_state") {
        errorDescription = "보안 검증에 실패했습니다. 다시 시도해주세요.";
      } else if (error === "naver_denied") {
        errorDescription = "네이버 로그인이 거부되었습니다.";
      }
      
      toast({
        title: "로그인 실패",
        description: errorDescription,
        variant: "destructive",
        duration: 5000,
      });
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [toast]);

  const handleLogout = async () => {
    await logout();
    toast({
      title: "로그아웃",
      description: "다음에 또 만나요!",
      duration: 3000,
    });
  };

  const navItems = [
    { href: "/", label: "홈", icon: Home },
    { href: "/top20", label: "가성비 TOP", icon: Trophy },
    { href: "/scan", label: "스캔", icon: Camera },
    { href: "/search", label: "검색", icon: Search },
    { href: "/health-tips", label: "건강상식", icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">
                V
              </div>
              <span className="font-bold text-xl tracking-tight text-foreground">
                Vitamin<span className="text-primary">Match</span>
              </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                >
                    <Icon className="w-4 h-4" />
                    {item.label}
                </Link>
              );
            })}
            {isLoggedIn && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="ml-4 flex items-center gap-2 px-2" data-testid="button-user-menu">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={user.profileImage || undefined} alt={user.displayName || "User"} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        {user.displayName?.charAt(0) || user.email?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium hidden lg:inline">{user.displayName}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user.displayName}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer" data-testid="button-logout">
                    <LogOut className="w-4 h-4 mr-2" />
                    로그아웃
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button size="sm" className="ml-4" onClick={() => setIsLoginOpen(true)} data-testid="button-login">로그인</Button>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-background pt-20 px-4 md:hidden animate-in slide-in-from-top-10 fade-in duration-200">
           <nav className="flex flex-col gap-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-xl text-lg font-medium transition-colors hover:bg-muted",
                    isActive ? "bg-primary/10 text-primary" : "text-foreground"
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                    <Icon className="w-6 h-6" />
                    {item.label}
                </Link>
              );
            })}
            <div className="mt-4 pt-4 border-t">
              {isLoggedIn && user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-xl">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={user.profileImage || undefined} alt={user.displayName || "User"} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {user.displayName?.charAt(0) || user.email?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{user.displayName}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full" size="lg" onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} data-testid="button-logout-mobile">
                    <LogOut className="w-4 h-4 mr-2" />
                    로그아웃
                  </Button>
                </div>
              ) : (
                <Button className="w-full" size="lg" onClick={() => { setIsLoginOpen(true); setIsMobileMenuOpen(false); }} data-testid="button-login-mobile">로그인</Button>
              )}
            </div>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 md:py-10 max-w-5xl pb-20 md:pb-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t py-12 bg-muted/30">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          <p className="mb-4">
            <span className="font-bold text-foreground">VitaminMatch</span> - 영양제 비서
          </p>
          <p>© 2024 VitaminMatch. All rights reserved.</p>
          <p className="mt-2 text-xs">
            본 서비스의 분석 결과는 참고용이며, 의학적 진단을 대신할 수 없습니다.
          </p>
        </div>
      </footer>
      
      {/* Mobile Bottom Tab Bar (Optional - strictly matching app feel) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-background border-t flex items-center justify-around z-50 pb-safe">
         {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 p-2">
                    <Icon className={cn("w-6 h-6", isActive ? "text-primary" : "text-muted-foreground")} />
                    <span className={cn("text-[10px] font-medium", isActive ? "text-primary" : "text-muted-foreground")}>
                      {item.label}
                    </span>
                </Link>
              );
            })}
      </div>

      <LoginDialog open={isLoginOpen} onOpenChange={setIsLoginOpen} />
    </div>
  );
}
