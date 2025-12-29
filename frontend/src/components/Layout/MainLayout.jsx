import Sidebar from './Sidebar';

/**
 * Main Layout Component
 * Wraps all authenticated pages with sidebar and main content area
 */
const MainLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-dark-bg">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        {children}
      </main>
    </div>
  );
};

export default MainLayout;

