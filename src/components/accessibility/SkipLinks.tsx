import { Link } from 'react-router-dom';

export const SkipLinks = () => {
  return (
    <div className="sr-only focus-within:not-sr-only">
      <a
        href="#main-content"
        className="fixed top-4 left-4 z-[100] bg-gmh-slate text-white px-4 py-2 rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gmh-amber focus:ring-offset-2 transition-all duration-200"
      >
        Skip to main content
      </a>
      <a
        href="#navigation"
        className="fixed top-4 left-32 z-[100] bg-gmh-slate text-white px-4 py-2 rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gmh-amber focus:ring-offset-2 transition-all duration-200"
      >
        Skip to navigation
      </a>
    </div>
  );
};