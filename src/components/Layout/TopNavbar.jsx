import React, { useState, useEffect, useRef } from 'react';
import { Bell, Search, Menu, LogOut, BookOpen, Users, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { logoutUser } from '../../services/authService';
import { deleteNotification } from '../../services/notificationService';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const TopNavbar = ({ toggleSidebar }) => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  
  const [books, setBooks] = useState([]);
  const [readers, setReaders] = useState([]);
  const [stockAlerts, setStockAlerts] = useState([]);
  const [dbNotifications, setDbNotifications] = useState([]);
  const [dismissedAlerts, setDismissedAlerts] = useState([]);
  
  const notifications = [...stockAlerts.filter(a => !dismissedAlerts.includes(a.id)), ...dbNotifications];

  const handleClearNotification = async (n) => {
    if (n.id.startsWith('low-') || n.id.startsWith('out-')) {
      setDismissedAlerts(prev => [...prev, n.id]);
    } else {
      await deleteNotification(n.id);
    }
  };
  
  const searchRef = useRef(null);
  const notifRef = useRef(null);

  // Extract a display name or email prefix
  const displayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Admin User';
  const initial = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    // Fetch data for search & notifications
    const unsubBooks = onSnapshot(collection(db, 'books'), (snapshot) => {
      const bks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBooks(bks);
      
      // Generate low stock notifications
      const alerts = [];
      bks.forEach(b => {
        if (b.available <= 3 && b.available > 0) {
          alerts.push({ id: `low-${b.id}`, type: 'warning', text: `Low stock: ${b.title} (${b.available} left)` });
        } else if (b.available === 0) {
          alerts.push({ id: `out-${b.id}`, type: 'error', text: `Out of stock: ${b.title}` });
        }
      });
      // We will merge this with other alerts later if needed
      setStockAlerts(alerts);
    });

    const unsubNotifs = onSnapshot(query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(20)), (snapshot) => {
      setDbNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubReaders = onSnapshot(collection(db, 'users'), (snapshot) => {
      setReaders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubBooks();
      unsubReaders();
      unsubNotifs();
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (val.trim().length > 0) {
      setIsSearchOpen(true);
    } else {
      setIsSearchOpen(false);
    }
  };

  const searchedBooks = books.filter(b => b.title.toLowerCase().includes(searchTerm.toLowerCase())).slice(0, 3);
  const searchedReaders = readers.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()) || r.email.toLowerCase().includes(searchTerm.toLowerCase())).slice(0, 3);

  const navigateTo = (path) => {
    navigate(path);
    setIsSearchOpen(false);
    setSearchTerm('');
  };

  return (
    <header className="h-20 fixed top-0 right-0 left-0 md:left-72 bg-background/60 backdrop-blur-xl border-b border-white/10 z-40 flex items-center justify-between px-4 md:px-8 transition-all duration-300">
      
      <div className="flex items-center gap-4 w-full md:w-auto z-50">
        <button 
          className="md:hidden p-2 text-textMuted hover:text-white transition-colors"
          onClick={toggleSidebar}
        >
          <Menu size={24} />
        </button>

        <div className="hidden md:flex items-center max-w-md w-full relative" ref={searchRef}>
          <Search className="absolute left-3 text-textMuted h-5 w-5" />
          <input 
            type="text" 
            placeholder="Search books, readers..." 
            className="input-field pl-10 bg-surface/50 border-white/5"
            value={searchTerm}
            onChange={handleSearch}
            onFocus={() => searchTerm.trim().length > 0 && setIsSearchOpen(true)}
          />

          {isSearchOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 glass-card border border-white/10 rounded-xl overflow-hidden shadow-2xl py-2 z-50">
              {searchedBooks.length > 0 && (
                <div className="mb-2">
                  <div className="px-4 py-1 flex items-center gap-2 text-xs font-semibold text-textMuted uppercase tracking-wider">
                    <BookOpen size={12} /> Books
                  </div>
                  {searchedBooks.map(b => (
                    <button key={b.id} onClick={() => navigateTo('/books')} className="w-full text-left px-4 py-2 text-sm text-white hover:bg-surface/50 transition-colors">
                      {b.title} <span className="text-textMuted ml-2">by {b.author}</span>
                    </button>
                  ))}
                </div>
              )}
              {searchedReaders.length > 0 && (
                <div>
                  <div className="px-4 py-1 flex items-center gap-2 text-xs font-semibold text-textMuted uppercase tracking-wider">
                    <Users size={12} /> Readers
                  </div>
                  {searchedReaders.map(r => (
                    <button key={r.id} onClick={() => navigateTo('/readers')} className="w-full text-left px-4 py-2 text-sm text-white hover:bg-surface/50 transition-colors flex justify-between">
                      <span>{r.name}</span>
                      <span className="text-textMuted text-xs">{r.membershipId}</span>
                    </button>
                  ))}
                </div>
              )}
              {searchedBooks.length === 0 && searchedReaders.length === 0 && (
                <div className="px-4 py-4 text-center text-sm text-textMuted">
                  No results found for "{searchTerm}"
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4 relative z-50">
        <div className="relative block" ref={notifRef}>
          <button 
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 text-textMuted hover:text-white transition-colors"
          >
            <Bell size={20} />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-2 w-2 h-2 bg-primary rounded-full animate-pulse"></span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute top-full right-0 mt-2 w-80 glass-card border border-white/10 rounded-xl shadow-2xl py-2 z-50 translate-x-4 sm:translate-x-0">
              <div className="px-4 py-2 border-b border-white/5 flex items-center w-full">
                 <h3 className="font-semibold text-white">Notifications</h3>
                 <span className="ml-auto bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full">{notifications.length}</span>
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map(n => (
                    <div key={n.id} className="px-4 py-3 hover:bg-surface/30 border-b border-white/5 flex gap-3 items-start transition-colors group relative">
                      <div className={`p-1.5 rounded-lg ${n.type === 'error' ? 'bg-red-500/20 text-red-400' : n.type === 'warning' ? 'bg-amber-500/20 text-amber-500' : n.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>
                        {n.type === 'info' || n.type === 'success' ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                      </div>
                      <div className="flex-1 pr-6">
                        <div className="text-sm text-textMain pt-0.5">{n.text}</div>
                        {n.createdAt && <div className="text-xs text-textMuted mt-1">{n.createdAt?.toDate ? n.createdAt.toDate().toLocaleString() : 'Just now'}</div>}
                      </div>
                      <button 
                        onClick={() => handleClearNotification(n)}
                        className="absolute right-4 top-3 p-1 text-textMuted opacity-0 group-hover:opacity-100 hover:text-white hover:bg-white/10 rounded transition-all"
                        title="Clear notification"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-6 text-center text-sm text-textMuted">
                    <p>You're all caught up!</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3 pl-2 md:pl-4 border-l border-white/10">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-medium text-white line-clamp-1">{displayName}</span>
            <span className="text-xs text-textMuted">Librarian</span>
          </div>
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold shadow-lg text-sm md:text-base cursor-pointer">
            {initial}
          </div>
          <button 
            onClick={async () => {
              const { error } = await logoutUser();
              if (error) toast.error(error);
            }}
            className="p-2 text-textMuted hover:text-red-400 transition-colors ml-1 hidden sm:block"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
