import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Library, LogOut, BookOpen, X, Users, ArrowLeftRight, Trophy } from 'lucide-react';
import { logoutUser } from '../../services/authService';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const { error } = await logoutUser();
    if (error) {
      toast.error(error);
    } else {
      navigate('/');
    }
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/books', label: 'Manage Books', icon: Library },
    { to: '/readers', label: 'Readers / Members', icon: Users },
    { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    { to: '/challenges', label: 'Reading Hub', icon: Trophy },
  ];

  return (
    <aside 
      className={`
        w-64 h-screen fixed left-0 top-0 z-20 transition-all duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        md:h-[calc(100vh-2rem)] md:m-4 md:rounded-2xl
        bg-surface/60 backdrop-blur-xl border border-white/10 shadow-2xl flex flex-col
      `}
    >
      <div className="p-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-xl text-primary">
            <BookOpen size={24} />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white via-textMain to-textMuted bg-clip-text text-transparent">
            Your Librarian
          </h1>
        </div>
        <button 
          className="md:hidden text-textMuted hover:text-white"
          onClick={() => setIsOpen(false)}
        >
          <X size={24} />
        </button>
      </div>

      <nav className="flex-1 py-6 px-4 space-y-2 relative">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setIsOpen(false)}
              className="relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group overflow-hidden"
            >
              {({ isActive }) => (
                <>
                  {/* Sliding glowing active background */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-purple-500/5 border-l-2 border-primary rounded-xl -z-10"
                      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    />
                  )}
                  <Icon 
                    size={20} 
                    className={`transition-colors duration-300 ${isActive ? 'text-primary' : 'text-textMuted group-hover:text-white'}`} 
                  />
                  <span className={`transition-all duration-300 ${isActive ? 'text-white font-medium pl-1' : 'text-textMuted group-hover:text-white'}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-textMuted hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 group"
        >
          <LogOut size={20} className="group-hover:rotate-12 transition-transform" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
