import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/layout/ScrollToTop";

// Route-level code splitting: each page ships in its own chunk and is only
// fetched when the user navigates to it, keeping the initial payload lean.
const Index = lazy(() => import("./pages/Index"));
const Design = lazy(() => import("./pages/Design"));
const Auth = lazy(() => import("./pages/Auth"));
const PaymentCallback = lazy(() => import("./pages/PaymentCallback"));
const Account = lazy(() => import("./pages/Account"));
const NotFound = lazy(() => import("./pages/NotFound"));
const BlogPost = lazy(() => import("./pages/BlogPost"));

const queryClient = new QueryClient();

const RouteFallback = () => (
  <div
    className="flex min-h-screen items-center justify-center"
    role="status"
    aria-label="Loading"
  >
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/design" element={<Design />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/payment-callback" element={<PaymentCallback />} />
            <Route path="/account" element={<Account />} />
            {/* Catch-all slug route renders dynamic blog posts */}
            <Route path="/:slug" element={<BlogPost />} />
            {/* Keep the wildcard 404 route last */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
