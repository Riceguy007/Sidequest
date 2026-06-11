import Navbar from '@/components/ui/Navbar';

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {children}
      <Navbar />
    </div>
  );
}
