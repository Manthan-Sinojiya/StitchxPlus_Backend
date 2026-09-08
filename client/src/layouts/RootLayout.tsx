import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

export function RootLayout() {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className={`flex-1 w-full ${isHomePage ? 'px-0 py-0 max-w-full' : 'max-w-7xl 2xl:max-w-[1536px] 3xl:max-w-[1920px] 4k:max-w-[2400px] mx-auto px-4 sm:px-6 lg:px-8 3xl:px-12 4k:px-16 pt-4 sm:pt-6 pb-12 sm:pb-16 3xl:pb-24'}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

