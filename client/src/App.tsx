import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import ProductDetail from "@/pages/ProductDetail";
import Collection from "@/pages/Collection";
import Account from "@/pages/Account";
import ResetPassword from "@/pages/ResetPassword";
import TermsOfUse from "@/pages/TermsOfUse";
import RefundPolicy from "@/pages/RefundPolicy";
import PrivacyCookies from "@/pages/PrivacyCookies";
import LegalNotice from "@/pages/LegalNotice";
import Testimonials from "@/pages/Testimonials";

// Scroll to top on every route change
function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function Router() {
  return (
    <>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/products/:id" component={ProductDetail} />
        <Route path="/collections/:slug" component={Collection} />
        <Route path="/account" component={Account} />
        <Route path="/reset-password/:token" component={ResetPassword} />
        <Route path="/legal/terms" component={TermsOfUse} />
        <Route path="/legal/mentions" component={LegalNotice} />
        <Route path="/legal/refund-policy" component={RefundPolicy} />
        <Route path="/legal/privacy-cookies" component={PrivacyCookies} />
        <Route path="/testimonials" component={Testimonials} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <CookieConsentBanner />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
