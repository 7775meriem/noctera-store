import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';

function RouterView() {
  const { pathname } = useStore();

  if (pathname === '/admin') {
    return <AdminPage />;
  }
  if (pathname === '/shop') {
    return <ShopPage />;
  }
  if (pathname === '/categories') {
    return <CategoriesPage />;
  }
  if (pathname === '/about') {
    return <AboutPage />;
  }
  if (pathname === '/contact') {
    return <ContactPage />;
  }
  if (pathname.startsWith('/product/')) {
    const id = decodeURIComponent(pathname.slice('/product/'.length));
    return <ProductDetailPage productId={id} />;
  }
  return <HomePage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <Layout>
          <RouterView />
        </Layout>
      </StoreProvider>
    </ErrorBoundary>
  );
}
