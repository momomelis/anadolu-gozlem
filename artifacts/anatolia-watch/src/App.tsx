import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { Layout } from '@/components/layout';
import Home from '@/pages/home';
import Cities from '@/pages/cities';
import CityDetail from '@/pages/city-detail';
import Neighborhoods from '@/pages/neighborhoods';
import Events from '@/pages/events';
import Alerts from '@/pages/alerts';
import Analytics from '@/pages/analytics';
import About from '@/pages/about';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } },
});

function Router() {
  return (
    <Layout>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/cities" component={Cities} />
          <Route path="/cities/:plateCode" component={CityDetail} />
          <Route path="/neighborhoods" component={Neighborhoods} />
          <Route path="/events" component={Events} />
          <Route path="/alerts" component={Alerts} />
          <Route path="/analytics" component={Analytics} />
          <Route path="/about" component={About} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Layout>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
