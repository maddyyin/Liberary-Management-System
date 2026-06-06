import React, { useState, useEffect } from 'react';
import { Trophy, Award, Medal, Zap, Star, ShieldAlert, CheckCircle2, Flame, Loader2, Sparkles } from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { motion } from 'framer-motion';

const Challenges = () => {
  const [loading, setLoading] = useState(true);
  const [readers, setReaders] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [books, setBooks] = useState([]);

  // Fetch all necessary data in real-time
  useEffect(() => {
    const unsubReaders = onSnapshot(collection(db, 'users'), (snap) => {
      setReaders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubTx = onSnapshot(collection(db, 'transactions'), (snap) => {
      setTransactions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubBooks = onSnapshot(collection(db, 'books'), (snap) => {
      setBooks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubReaders();
      unsubTx();
      unsubBooks();
    };
  }, []);

  // Compute stats for Leaderboard (Count total issued + returned transactions per reader)
  const getLeaderboardData = () => {
    const counts = {};
    transactions.forEach((tx) => {
      if (tx.userId) {
        counts[tx.userId] = (counts[tx.userId] || 0) + 1;
      }
    });

    return readers
      .map((reader) => ({
        ...reader,
        totalBorrows: counts[reader.id] || 0,
      }))
      .sort((a, b) => b.totalBorrows - a.totalBorrows);
  };

  const leaderboard = getLeaderboardData();

  // Compute System-wide Quest Stats
  // 1. Bibliophile Quest: Max borrows by any single active reader (Target: 5)
  const maxBorrows = leaderboard.length > 0 ? leaderboard[0].totalBorrows : 0;
  const quest1Percent = Math.min(100, Math.round((maxBorrows / 5) * 100));

  // 2. Tech Explorer Quest: Total Technology category checkouts (Target: 3)
  const techBookIds = books.filter(b => b.category === 'Technology').map(b => b.id);
  const techCheckouts = transactions.filter(tx => techBookIds.includes(tx.bookId)).length;
  const quest2Percent = Math.min(100, Math.round((techCheckouts / 3) * 100));

  // 3. Early Bird Return: Transactions returned within 3 days (Target: 1)
  const quickReturns = transactions.filter((tx) => {
    if (tx.status === 'returned' && tx.issueDate && tx.returnDate) {
      const issueTime = new Date(tx.issueDate).getTime();
      const returnTime = new Date(tx.returnDate).getTime();
      const diffDays = (returnTime - issueTime) / (1000 * 60 * 60 * 24);
      return diffDays <= 3;
    }
    return false;
  }).length;
  const quest3Percent = Math.min(100, Math.round((quickReturns / 1) * 100));

  // Achievements Definition & State Check
  const achievements = [
    {
      id: 'bookworm',
      title: 'Avid Bookworm',
      desc: 'Have a reader borrow 3 or more books.',
      unlocked: leaderboard.some(r => r.totalBorrows >= 3),
      icon: Award,
      color: 'text-amber-400 bg-amber-400/10 border-amber-500/20'
    },
    {
      id: 'grandmaster',
      title: 'Grandmaster Reader',
      desc: 'Have a reader borrow 5 or more books.',
      unlocked: leaderboard.some(r => r.totalBorrows >= 5),
      icon: Trophy,
      color: 'text-purple-400 bg-purple-400/10 border-purple-500/20'
    },
    {
      id: 'tech_guru',
      title: 'Tech Guru',
      desc: 'Issue at least 2 Technology category books.',
      unlocked: techCheckouts >= 2,
      icon: Zap,
      color: 'text-cyan-400 bg-cyan-400/10 border-cyan-500/20'
    },
    {
      id: 'speed_demon',
      title: 'Speed Returner',
      desc: 'Return a book within 3 days of issue.',
      unlocked: quickReturns >= 1,
      icon: Flame,
      color: 'text-rose-400 bg-rose-400/10 border-rose-500/20'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">Reading Hub & Challenges</h1>
          <p className="text-textMuted">Compete in monthly reading quests, view reader leaderboards, and unlock milestone trophies.</p>
        </div>
        <div className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 px-4 py-2 rounded-xl text-purple-400 font-semibold text-sm animate-pulse">
          <Sparkles size={16} />
          Active Season: June 2026
        </div>
      </div>

      {/* Grid of Quests and Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns - Reading Challenges */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="text-primary" size={20} />
            Monthly Reading Quests
          </h2>

          <div className="space-y-4">
            
            {/* Quest 1 */}
            <div className="glass-card p-6 border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-white text-base mb-1">Quest: The Ultimate Bibliophile</h3>
                  <p className="text-xs text-textMuted">Borrow at least 5 books on a single active membership account.</p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${quest1Percent === 100 ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
                  {quest1Percent === 100 ? 'Completed' : `${quest1Percent}%`}
                </span>
              </div>
              <div className="space-y-2">
                <div className="w-full bg-surfaceLight rounded-full h-2 overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${quest1Percent}%` }}
                    transition={{ duration: 1 }}
                    className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full"
                  />
                </div>
                <div className="flex justify-between text-xs text-textMuted">
                  <span>Current Leader: {maxBorrows} borrow(s)</span>
                  <span>Target: 5 borrows</span>
                </div>
              </div>
            </div>

            {/* Quest 2 */}
            <div className="glass-card p-6 border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-white text-base mb-1">Quest: Technology Pioneer</h3>
                  <p className="text-xs text-textMuted">Circulate at least 3 books from the Technology category system-wide.</p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${quest2Percent === 100 ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'}`}>
                  {quest2Percent === 100 ? 'Completed' : `${quest2Percent}%`}
                </span>
              </div>
              <div className="space-y-2">
                <div className="w-full bg-surfaceLight rounded-full h-2 overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${quest2Percent}%` }}
                    transition={{ duration: 1 }}
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-400 rounded-full"
                  />
                </div>
                <div className="flex justify-between text-xs text-textMuted">
                  <span>Circulation Progress: {techCheckouts} checkouts</span>
                  <span>Target: 3 checkouts</span>
                </div>
              </div>
            </div>

            {/* Quest 3 */}
            <div className="glass-card p-6 border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-white text-base mb-1">Quest: Speed Reader</h3>
                  <p className="text-xs text-textMuted">Achieve an early return by returning a book within 3 days of borrowing.</p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${quest3Percent === 100 ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                  {quest3Percent === 100 ? 'Completed' : `${quest3Percent}%`}
                </span>
              </div>
              <div className="space-y-2">
                <div className="w-full bg-surfaceLight rounded-full h-2 overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${quest3Percent}%` }}
                    transition={{ duration: 1 }}
                    className="h-full bg-gradient-to-r from-rose-500 to-orange-400 rounded-full"
                  />
                </div>
                <div className="flex justify-between text-xs text-textMuted">
                  <span>Fast Returns: {quickReturns} return(s)</span>
                  <span>Target: 1 return</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Right Column - Trophy cabinet */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="text-yellow-400" size={20} />
            Achievement Trophy Cabinet
          </h2>
          
          <div className="grid grid-cols-1 gap-4">
            {achievements.map((badge) => {
              const BadgeIcon = badge.icon;
              return (
                <motion.div
                  key={badge.id}
                  whileHover={{ scale: 1.02, rotate: [0, -1, 1, 0] }}
                  className={`glass-card p-4 border rounded-xl flex items-center gap-4 relative overflow-hidden transition-all duration-300 ${badge.unlocked ? 'border-white/10 opacity-100 bg-surface/40' : 'border-white/5 opacity-50 bg-surface/10'}`}
                >
                  <div className={`p-3 rounded-xl border ${badge.unlocked ? badge.color : 'text-textMuted bg-surface/50 border-white/5'}`}>
                    <BadgeIcon size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white text-sm truncate flex items-center gap-1.5">
                      {badge.title}
                      {badge.unlocked && <CheckCircle2 size={14} className="text-green-400" />}
                    </h4>
                    <p className="text-xs text-textMuted line-clamp-1">{badge.desc}</p>
                  </div>
                  {!badge.unlocked && (
                    <span className="text-[10px] uppercase font-bold text-textMuted border border-white/5 px-2 py-0.5 rounded bg-surface">
                      Locked
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reader Leaderboard Section */}
      <div className="space-y-4 pt-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Medal className="text-indigo-400" size={20} />
          Reader Leaderboard
        </h2>

        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-surfaceLight/50 border-b border-white/5">
                  <th className="py-4 px-6 text-sm font-medium text-textMuted w-20">Rank</th>
                  <th className="py-4 px-6 text-sm font-medium text-textMuted">Member Name</th>
                  <th className="py-4 px-6 text-sm font-medium text-textMuted">Membership ID</th>
                  <th className="py-4 px-6 text-sm font-medium text-textMuted">Status</th>
                  <th className="py-4 px-6 text-sm font-medium text-textMuted text-right">Total Borrowings</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((member, index) => (
                  <tr key={member.id} className="border-b border-white/5 hover:bg-surfaceLight/30 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center font-bold text-sm">
                        {index === 0 ? (
                          <span className="text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded-lg border border-yellow-500/20 text-xs">#1 Gold</span>
                        ) : index === 1 ? (
                          <span className="text-slate-300 bg-slate-300/10 px-2 py-0.5 rounded-lg border border-slate-400/20 text-xs">#2 Silver</span>
                        ) : index === 2 ? (
                          <span className="text-amber-600 bg-amber-600/10 px-2 py-0.5 rounded-lg border border-amber-600/20 text-xs">#3 Bronze</span>
                        ) : (
                          <span className="text-textMuted">#{index + 1}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-white">{member.name}</div>
                      <div className="text-xs text-textMuted truncate max-w-xs">{member.email}</div>
                    </td>
                    <td className="py-4 px-6 text-textMain">{member.membershipId}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${member.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/25' : 'bg-red-500/10 text-red-400 border-red-500/25'}`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-bold text-white pr-10">
                      {member.totalBorrows} books
                    </td>
                  </tr>
                ))}

                {leaderboard.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-textMuted">
                      No readers found in membership database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Challenges;
