import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Library, LogOut, BookOpen, X, Users, ArrowLeftRight } from 'lucide-react';
import { logoutUser } from '../../services/authService';
import toast from 'react-hot-toast';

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

  return (
    <aside 
      className={`
        w-64 h-screen fixed left-0 top-0 glass-panel border-r border-white/5 
        flex flex-col z-20 transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}
    >
      <div className="p-6 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-xl text-primary">
            <BookOpen size={24} />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-textMuted bg-clip-text text-transparent">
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

      <nav className="flex-1 py-6 px-4 space-y-2">
        <NavLink
          to="/dashboard"
          onClick={() => setIsOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              isActive
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-textMuted hover:bg-surface/50 hover:text-white'
            }`
          }
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        
        <NavLink
          to="/books"
          onClick={() => setIsOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              isActive
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-textMuted hover:bg-surface/50 hover:text-white'
            }`
          }
        >
          <Library size={20} />
          <span>Manage Books</span>
        </NavLink>

        <NavLink
          to="/readers"
          onClick={() => setIsOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              isActive
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-textMuted hover:bg-surface/50 hover:text-white'
            }`
          }
        >
          <Users size={20} />
          <span>Readers / Members</span>
        </NavLink>

        <NavLink
          to="/transactions"
          onClick={() => setIsOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              isActive
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-textMuted hover:bg-surface/50 hover:text-white'
            }`
          }
        >
          <ArrowLeftRight size={20} />
          <span>Transactions</span>
        </NavLink>
      </nav>

      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-textMuted hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
