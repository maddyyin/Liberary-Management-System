import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Edit2, Trash2, ArrowUpRight, BookOpen, RotateCcw } from 'lucide-react';

export const getCoverStyle = (category) => {
  const cats = {
    'Fiction': 'from-indigo-600 via-blue-700 to-slate-900 border-indigo-500/20 text-indigo-200',
    'Non-Fiction': 'from-teal-600 via-emerald-700 to-slate-900 border-teal-500/20 text-teal-200',
    'Science Fiction': 'from-purple-600 via-pink-700 to-slate-950 border-purple-500/20 text-purple-200',
    'Technology': 'from-cyan-500 via-blue-800 to-slate-950 border-cyan-500/30 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.15)]',
    'History': 'from-amber-700 via-orange-800 to-stone-900 border-amber-700/20 text-amber-200',
    'Mystery': 'from-violet-950 via-slate-900 to-zinc-950 border-violet-800/20 text-violet-200',
    'Romance': 'from-rose-500 via-pink-600 to-red-950 border-rose-500/20 text-rose-200',
    'Thriller': 'from-red-700 via-stone-900 to-neutral-950 border-red-700/20 text-red-200',
    'Biography': 'from-blue-700 via-indigo-900 to-slate-950 border-blue-600/20 text-blue-200',
    'Self-Help': 'from-lime-600 via-emerald-700 to-teal-950 border-lime-500/20 text-lime-200',
    'Fantasy': 'from-fuchsia-600 via-purple-700 to-violet-950 border-fuchsia-500/20 text-fuchsia-200 shadow-[0_0_15px_rgba(217,70,239,0.15)]',
    'Horror': 'from-red-950 via-stone-950 to-black border-red-900/10 text-red-400',
    'Poetry': 'from-orange-500 via-amber-600 to-yellow-950 border-orange-400/20 text-orange-200',
    'Business': 'from-sky-600 via-blue-700 to-slate-900 border-sky-600/20 text-sky-200',
    'Art': 'from-yellow-500 via-rose-500 to-indigo-950 border-yellow-500/20 text-yellow-200',
  };
  return cats[category] || 'from-slate-600 via-slate-800 to-slate-950 border-white/5 text-slate-200';
};

const BookCard3D = ({ book, onEdit, onDelete, onToggleBookmark, onIssue }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const coverGradient = getCoverStyle(book.category);

  return (
    <div 
      className="perspective-1000 w-full h-[320px] cursor-pointer relative"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="relative w-full h-full transform-style-3d transition-transform duration-700"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        whileHover={!isFlipped ? { rotateY: -15, rotateX: 5, scale: 1.02, z: 10 } : {}}
      >
        {/* FRONT OF THE BOOK */}
        <div 
          className={`absolute inset-0 backface-hidden bg-gradient-to-br ${coverGradient} border rounded-2xl p-5 flex flex-col justify-between shadow-xl overflow-hidden`}
          style={{ pointerEvents: isFlipped ? 'none' : 'auto' }}
        >
          {/* Subtle patterns/cover highlights */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-black/30 border-r border-white/10 rounded-l-2xl" /> {/* Spine shadow */}

          <div className="pl-3 flex justify-between items-start z-10">
            <span className="text-xs uppercase tracking-wider font-semibold opacity-85">
              {book.category}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(book);
              }}
              className={`p-1.5 rounded-lg transition-colors bg-black/20 border border-white/5 ${book.isBookmarked ? 'text-yellow-400 border-yellow-400/20' : 'text-white/60 hover:text-yellow-400'}`}
            >
              <Star size={16} fill={book.isBookmarked ? "currentColor" : "none"} />
            </button>
          </div>

          <div className="pl-3 py-6 z-10 flex-1 flex flex-col justify-center">
            <h3 className="font-bold text-lg md:text-xl text-white tracking-tight leading-tight mb-2 line-clamp-3">
              {book.title}
            </h3>
            <p className="text-sm opacity-75 line-clamp-1 italic">
              by {book.author}
            </p>
          </div>

          <div className="pl-3 flex justify-between items-center z-10 mt-auto border-t border-white/10 pt-3">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase opacity-60">Status</span>
              <span className={`text-xs font-semibold ${book.available > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {book.available > 0 ? `${book.available} Available` : 'Out of Stock'}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs opacity-80 bg-white/10 px-2.5 py-1 rounded-full border border-white/10">
              Details <ArrowUpRight size={12} />
            </div>
          </div>
        </div>

        {/* BACK OF THE BOOK */}
        <div 
          className="absolute inset-0 backface-hidden bg-surfaceLight border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-2xl rotate-y-180"
          style={{ pointerEvents: isFlipped ? 'auto' : 'none' }}
          onClick={(e) => {
            e.stopPropagation(); // Stop click propagation so clicking content/bg doesn't flip back
          }}
        >
          <div className="absolute left-0 top-0 right-0 h-1.5 bg-primary/40 rounded-t-2xl" />
          
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-bold text-white text-base line-clamp-2 pr-4">{book.title}</h4>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] bg-surface px-2 py-0.5 rounded border border-white/5 text-textMuted uppercase whitespace-nowrap">
                    {book.category}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFlipped(false);
                    }}
                    className="p-1 text-textMuted hover:text-white rounded hover:bg-white/5 transition-colors"
                    title="Flip to front"
                  >
                    <RotateCcw size={12} />
                  </button>
                </div>
              </div>
              
              <p className="text-xs text-textMuted leading-relaxed mb-4 line-clamp-3">
                Explore this {book.category.toLowerCase()} book written by {book.author}. Modify metadata, issue to active readers, or track real-time stocks below.
              </p>
            </div>

            <div className="space-y-2 text-xs bg-surface/50 border border-white/5 rounded-xl p-3 mb-2">
              <div className="flex justify-between">
                <span className="text-textMuted">Author:</span>
                <span className="text-white font-medium">{book.author}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">Total Copies:</span>
                <span className="text-white font-medium">{book.quantity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">Available:</span>
                <span className={`font-semibold ${book.available > 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {book.available} / {book.quantity}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-3 border-t border-white/5 mt-auto">
            {book.available > 0 && onIssue && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onIssue(book);
                }}
                className="flex-1 bg-primary hover:bg-primaryHover text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1 transition-colors"
              >
                <BookOpen size={13} />
                Issue
              </button>
            )}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onEdit(book);
              }}
              className="p-2 bg-surface hover:bg-border text-textMuted hover:text-white rounded-lg transition-colors border border-white/5"
              title="Edit Book"
            >
              <Edit2 size={14} />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete(book);
              }}
              className="p-2 bg-surface hover:bg-red-500/20 text-textMuted hover:text-red-400 rounded-lg transition-colors border border-white/5"
              title="Delete Book"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default BookCard3D;
