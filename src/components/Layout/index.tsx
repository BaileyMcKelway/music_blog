import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  return (
    <div className="h-screen w-screen">
      <h1 className="absolute top-6 left-6 text-xl font-semibold">Music Blog</h1>
      <div className="h-full w-full flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

export default Layout;
