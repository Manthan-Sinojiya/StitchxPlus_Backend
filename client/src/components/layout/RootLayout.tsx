import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from '../cart/CartDrawer';

export function RootLayout() {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 text-navy-900 font-sans selection:bg-gold-500 selection:text-navy-950">
      <Header />
      <main
        className={`flex-1 w-full ${isHomePage ? 'px-0 py-0 max-w-full' : 'max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1920px] 4k:max-w-[2400px] mx-auto px-4 sm:px-6 lg:px-8 3xl:px-12 4k:px-16 py-6 sm:py-8 lg:py-10 3xl:py-14'}`}
      >
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
