import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import TopChart from "@/pages/top-chart";
import SearchPage from "@/pages/search";
import Diagnosis from "@/pages/diagnosis";
import Analyze from "@/pages/analyze";
import MySupplements from "@/pages/my-supplements";
import Manufacturers from "@/pages/manufacturers";

import ProductDetail from "@/pages/product-detail";
import HealthTipsList from "@/pages/health-tips-list";
import HealthTipDetail from "@/pages/health-tip-detail";
import CategoryPage from "@/pages/category";
import ScanPage from "@/pages/scan";
import PasswordGate from "@/components/password-gate";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/top20" component={TopChart} />
      <Route path="/search" component={SearchPage} />
      <Route path="/diagnosis" component={Diagnosis} />
      <Route path="/analyze" component={Analyze} />
      <Route path="/my-supplements" component={MySupplements} />
      <Route path="/manufacturers" component={Manufacturers} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/health-tips" component={HealthTipsList} />
      <Route path="/health-tips/:id" component={HealthTipDetail} />
      <Route path="/category/:categoryId" component={CategoryPage} />
      <Route path="/scan" component={ScanPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <PasswordGate>
          <Router />
        </PasswordGate>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
