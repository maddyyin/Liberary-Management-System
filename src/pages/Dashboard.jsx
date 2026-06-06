import React, { useState, useEffect } from 'react';
import { BookMarked, BookX, Users, TrendingUp, BookOpen, Loader2 } from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion';

// eslint-disable-next-line no-unused-vars
const StatCard = ({ title, value, icon: Icon, colorClass, trend }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className="glass-card p-6 flex flex-col group relative overflow-hidden hover:border-white/20 transition-all duration-300"
    >
      {/* Interactive hover glow */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition duration-300"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              250px circle at ${mouseX}px ${mouseY}px,
              rgba(99, 102, 241, 0.15),
              transparent 80%
            )
          `,
        }}
      />
      <div className="flex justify-between items-start mb-4 z-10">
        <div className={`p-3 rounded-xl ${colorClass}`}>
          <Icon size={24} className="text-white" />
        </div>
        <span className="text-sm font-medium text-green-400 flex items-center gap-1 bg-green-400/10 px-2 py-1 rounded-lg">
          <TrendingUp size={14} /> {trend}
        </span>
      </div>
      <div className="mt-2 z-10">
        <h3 className="text-textMuted text-sm font-medium mb-1">{title}</h3>
        <div className="text-3xl font-bold text-white tracking-tight">{value}</div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    issued: 0,
    activeMembers: 0
  });
  const [loading, setLoading] = useState(true);
  const [genreData, setGenreData] = useState([]);
  const [activityData, setActivityData] = useState([]);

  useEffect(() => {
    // Books listener for total, available, issued and genres
    const unsubscribeBooks = onSnapshot(collection(db, 'books'), (snapshot) => {
      let total = 0;
      let available = 0;
      const genres = {};

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        total += Number(data.quantity) || 0;
        available += Number(data.available) || 0;
        
        const category = data.category || 'Uncategorized';
        genres[category] = (genres[category] || 0) + 1;
      });

      const formattedGenres = Object.keys(genres).map(key => ({
        name: key,
        value: genres[key]
      }));
      setGenreData(formattedGenres);

      setStats(prev => ({
        ...prev,
        total,
        available,
        issued: Math.max(0, total - available)
      }));
    }, (error) => {
      console.error("Error fetching books:", error);
      setLoading(false);
    });

    // Users listener for active members
    const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const activeCount = snapshot.docs.filter(doc => doc.data().status !== 'inactive').length;
      setStats(prev => ({
        ...prev,
        activeMembers: activeCount
      }));
    }, (error) => {
      console.error("Error fetching users:", error);
      setLoading(false);
    });

    // Transactions listener for activity
    const unsubscribeTx = onSnapshot(collection(db, 'transactions'), (snapshot) => {
      const months = [];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
          name: monthNames[d.getMonth()],
          month: d.getMonth(),
          year: d.getFullYear(),
          issues: 0,
          returns: 0
        });
      }

      snapshot.docs.forEach(doc => {
        const data = doc.data();

        if (data.issueDate) {
          const issueDate = new Date(data.issueDate);
          const monthData = months.find(m => m.month === issueDate.getMonth() && m.year === issueDate.getFullYear());
          if (monthData) monthData.issues++;
        }

        if (data.returnDate) {
          const returnDate = new Date(data.returnDate);
          const monthData = months.find(m => m.month === returnDate.getMonth() && m.year === returnDate.getFullYear());
          if (monthData) monthData.returns++;
        }
      });
      
      setActivityData(months);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching transactions:", error);
      setLoading(false);
    });

    return () => {
      unsubscribeBooks();
      unsubscribeUsers();
      unsubscribeTx();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">Overview Dashboard</h1>
          <p className="text-textMuted">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="text-sm text-textMuted bg-surface px-4 py-2 rounded-lg border border-white/5">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Books (Inventory)" 
          value={stats.total} 
          icon={BookMarked} 
          colorClass="bg-blue-500 shadow-lg shadow-blue-500/20"
          trend="+New"
        />
        <StatCard 
          title="Available Books" 
          value={stats.available} 
          icon={BookOpen} 
          colorClass="bg-emerald-500 shadow-lg shadow-emerald-500/20"
          trend="Stock"
        />
        <StatCard 
          title="Issued Books" 
          value={stats.issued} 
          icon={BookX} 
          colorClass="bg-amber-500 shadow-lg shadow-amber-500/20"
          trend="Active"
        />
        <StatCard 
          title="Active Members" 
          value={stats.activeMembers} 
          icon={Users} 
          colorClass="bg-purple-500 shadow-lg shadow-purple-500/20"
          trend="Real-time"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 min-h-[400px]">
          <h3 className="text-lg font-bold text-white mb-4">Monthly Activity</h3>
          <div className="h-80 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Bar dataKey="issues" name="Issues" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="returns" name="Returns" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass-card p-6 min-h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-white mb-4">Books by Category</h3>
           <div className="flex-1 w-full min-h-[300px]">
            {genreData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genreData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {genreData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'][index % 5]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-textMuted text-sm">
                No categories found.
              </div>
            )}
            
            <div className="flex flex-wrap gap-2 mt-4 justify-center">
              {genreData.map((entry, index) => (
                <div key={index} className="flex items-center gap-1 text-xs text-textMuted">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'][index % 5] }} />
                  {entry.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
