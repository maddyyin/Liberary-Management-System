import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, Sparkles, Loader2, BookOpen, AlertCircle, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../../firebase/config';
import IssueBookModal from '../Modals/IssueBookModal';

const LibrarianAI = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Hello! I'm Athena, your AI-powered librarian assistant. 📚✨\n\nI can analyze your catalog and transaction logs in real-time to suggest books, check inventory levels, find active readers, or list stock warnings. How can I help you today?",
      suggestions: [
        'Recommend a Tech book',
        'Show low stock warnings',
        'Find top readers',
        'Search for mystery books'
      ]
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [books, setBooks] = useState([]);
  const [readers, setReaders] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [issueBookId, setIssueBookId] = useState('');
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);

  const chatEndRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load context data when panel is opened
  useEffect(() => {
    if (isOpen) {
      loadLibraryData();
    }
  }, [isOpen]);

  const loadLibraryData = async () => {
    try {
      const booksSnap = await getDocs(collection(db, 'books'));
      const readersSnap = await getDocs(collection(db, 'users'));
      const txSnap = await getDocs(collection(db, 'transactions'));
      
      setBooks(booksSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setReaders(readersSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setTransactions(txSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error("Error fetching AI context:", err);
    }
  };

  const runLocalMatcher = (queryStr) => {
    let replyText = "";
    let replyData = null;
    let suggestions = [];

    // 1. RECOMMEND BY GENRE / CATEGORY (put longer category matches first)
    const categoryMatch = ['science fiction', 'non-fiction', 'fiction', 'technology', 'history', 'mystery', 'romance', 'thriller', 'biography', 'self-help', 'fantasy', 'horror', 'poetry', 'business', 'art']
      .find(cat => queryStr.includes(cat) || (cat === 'technology' && queryStr.includes('tech')));

    if (queryStr.includes('recommend') || queryStr.includes('suggest') || queryStr.includes('find') || queryStr.includes('search')) {
      let category = categoryMatch;
      if (!category && queryStr.includes('tech')) category = 'Technology';
      else if (categoryMatch) {
        category = categoryMatch.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      }

      if (category) {
        const matchedBooks = books.filter(b => b.category === category && b.available > 0);
        if (matchedBooks.length > 0) {
          replyText = `Here are some available **${category}** books I found in your catalog. You can issue them directly to readers using the quick action button below!`;
          replyData = {
            type: 'books',
            items: matchedBooks.slice(0, 3)
          };
        } else {
          replyText = `I checked the catalog, but we currently don't have any available copies of **${category}** books in stock.`;
        }
      }
    }

    // 2. LOW STOCK WARNINGS
    if (!replyText && (queryStr.includes('stock') || queryStr.includes('warning') || queryStr.includes('low') || queryStr.includes('alert'))) {
      const lowStock = books.filter(b => b.available <= 3);
      if (lowStock.length > 0) {
        replyText = `⚠️ **Inventory Stock Alert**\nFound ${lowStock.length} book(s) that are low or out of stock:`;
        replyData = {
          type: 'stock-alerts',
          items: lowStock.map(b => ({
            id: b.id,
            title: b.title,
            available: b.available,
            quantity: b.quantity
          }))
        };
        suggestions = ['Recommend a Tech book', 'Find top readers'];
      } else {
        replyText = `✅ All quiet on the inventory front! All catalog books have healthy stock levels (above 3 copies available).`;
      }
    }

    // 3. TOP READERS
    if (!replyText && (queryStr.includes('reader') || queryStr.includes('member') || queryStr.includes('active') || queryStr.includes('user'))) {
      const counts = {};
      transactions.forEach(tx => {
        if (tx.userId && tx.status === 'issued') {
          counts[tx.userId] = (counts[tx.userId] || 0) + 1;
        }
      });
      const sortedReaders = Object.keys(counts)
        .map(id => {
          const r = readers.find(reader => reader.id === id);
          return {
            name: r ? r.name : 'Unknown Reader',
            email: r ? r.email : '',
            count: counts[id]
          };
        })
        .sort((a, b) => b.count - a.count);

      if (sortedReaders.length > 0) {
        replyText = `📊 **Active Borrowers Leaderboard**\nHere are the top members with active books checked out currently:`;
        replyData = {
          type: 'readers',
          items: sortedReaders.slice(0, 3)
        };
      } else {
        replyText = `There are currently no active transactions or issued books in circulation.`;
      }
    }

    // 4. SEARCH FOR A SPECIFIC BOOK
    if (!replyText) {
      const matched = books.filter(b => 
        b.title.toLowerCase().includes(queryStr) || 
        b.author.toLowerCase().includes(queryStr)
      );

      if (matched.length > 0 && queryStr.length > 3) {
        replyText = `I searched the catalog and found ${matched.length} match(es) for your query:`;
        replyData = {
          type: 'books',
          items: matched.slice(0, 3)
        };
      }
    }

    // 5. DEFAULT Conversational fallback
    if (!replyText) {
      replyText = "I couldn't find a specific command for that. Here are some things I can do for you:\n\n* **Category suggestions**: Ask \"Recommend mystery books\"\n* **Inventory audits**: Ask \"Show me low stock warnings\"\n* **Circulation stats**: Ask \"Who are the top readers?\"\n* **Catalog search**: Ask for a specific book title or author.";
      suggestions = [
        'Recommend a Science Fiction book',
        'Show low stock warnings',
        'Find top readers'
      ];
    }

    return { replyText, replyData, suggestions };
  };

  const processMessage = async (text) => {
    setLoading(true);
    const queryStr = text.toLowerCase().trim();
    let replyText = "";
    let replyData = null;
    let suggestions = [];

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (apiKey) {
      try {
        // Map transactions with book titles and reader names for context richness
        const mappedTransactions = transactions.slice(0, 15).map(t => {
          const book = books.find(b => b.id === t.bookId);
          const reader = readers.find(r => r.id === t.userId);
          return {
            bookTitle: book ? book.title : 'Unknown Book',
            readerName: reader ? reader.name : 'Unknown Reader',
            status: t.status,
            issueDate: t.issueDate,
            returnDate: t.returnDate
          };
        });

        const systemPrompt = `You are Athena, a premium, intelligent AI librarian assistant for the "Your Librarian" Library Management System (LMS).
You have access to the library's live database:
- Catalog (Books): ${JSON.stringify(books.map(b => ({ id: b.id, title: b.title, author: b.author, category: b.category, available: b.available, quantity: b.quantity })))}
- Active Readers (Members): ${JSON.stringify(readers.map(r => ({ id: r.id, name: r.name, email: r.email, status: r.status, membershipId: r.membershipId })))}
- Recent Transactions (Circulation): ${JSON.stringify(mappedTransactions)}

Instructions:
1. Provide a professional, warm, and highly conversational response. Use standard Markdown styling (e.g. bold text for books or statistics).
2. Answer the user's queries based directly on the live database context provided above.
3. If you recommend specific books, write their exact titles. We will automatically search your reply text, extract these titles, and generate quick action buttons for them.
4. Keep responses focused, concise, and clean (max 3 short paragraphs).
5. If you do not have enough data to answer, state it clearly.

User query: "${text}"`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [
              { role: 'user', parts: [{ text: systemPrompt }] }
            ]
          })
        });

        if (!response.ok) {
          throw new Error(`Gemini API returned status ${response.status}`);
        }

        const data = await response.json();
        replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

        if (!replyText) {
          throw new Error("Received empty text candidate from Gemini API");
        }

        // Render matching books in response text as quick-issue action cards
        const matchedBooks = books.filter(b => 
          replyText.toLowerCase().includes(b.title.toLowerCase())
        );

        if (matchedBooks.length > 0) {
          replyData = {
            type: 'books',
            items: matchedBooks.slice(0, 3)
          };
        }

        suggestions = [
          'Show low stock warnings',
          'Find top readers',
          'Recommend a Tech book'
        ];

      } catch (err) {
        console.error("Gemini API request failed, using local rule matcher fallback:", err);
        const fallback = runLocalMatcher(queryStr);
        replyText = fallback.replyText;
        replyData = fallback.replyData;
        suggestions = fallback.suggestions;
      }
    } else {
      const fallback = runLocalMatcher(queryStr);
      replyText = fallback.replyText;
      replyData = fallback.replyData;
      suggestions = fallback.suggestions;
    }

    setMessages(prev => [...prev, {
      id: Math.random().toString(),
      sender: 'bot',
      text: replyText,
      data: replyData,
      suggestions: suggestions.length > 0 ? suggestions : undefined
    }]);
    setLoading(false);
  };

  const handleSend = (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    // Add user message
    setMessages(prev => [...prev, {
      id: Math.random().toString(),
      sender: 'user',
      text: text
    }]);

    if (!textToSend) setInputValue('');
    processMessage(text);
  };

  const triggerIssueFlow = (bookId) => {
    setIssueBookId(bookId);
    setIsIssueModalOpen(true);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-primary hover:bg-primaryHover text-white p-4 rounded-full shadow-2xl transition-all duration-300 active:scale-95 group relative flex items-center justify-center border border-white/10"
        >
          {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
          {/* Glowing pulse ring */}
          <span className="absolute -inset-1 rounded-full border border-primary/40 animate-ping pointer-events-none"></span>
        </button>
      </div>

      {/* Slide-out Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-24 right-6 w-96 max-w-[calc(100vw-2rem)] h-[500px] glass-card shadow-2xl border border-white/10 z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 bg-surfaceLight/30 flex items-center justify-between relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-purple-500/10 pointer-events-none" />
              <div className="flex items-center gap-2.5 z-10">
                <div className="p-1.5 rounded-lg bg-primary/20 text-primary">
                  <Bot size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Athena AI Librarian</h3>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="text-[10px] text-textMuted font-medium">Virtual Assistant</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 text-textMuted hover:text-white rounded hover:bg-white/5 transition-colors z-10"
              >
                <X size={16} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-primary text-white rounded-tr-none'
                      : 'bg-surfaceLight/70 border border-white/5 text-textMain rounded-tl-none'
                  }`}>
                    {/* Render basic markdown-like bullet points & bold tags */}
                    <div className="whitespace-pre-line">
                      {msg.text.split('**').map((chunk, i) => i % 2 === 1 ? <strong key={i} className="text-white font-semibold">{chunk}</strong> : chunk)}
                    </div>

                    {/* Custom Data Widgets */}
                    {msg.data?.type === 'books' && (
                      <div className="mt-3 space-y-2">
                        {msg.data.items.map((b) => (
                          <div key={b.id} className="bg-surface/50 border border-white/5 rounded-xl p-2.5 flex justify-between items-center gap-3">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-semibold text-white truncate text-[11px]">{b.title}</h4>
                              <p className="text-[10px] text-textMuted truncate">by {b.author}</p>
                            </div>
                            <button
                              onClick={() => triggerIssueFlow(b.id)}
                              className="text-[10px] bg-primary/20 hover:bg-primary text-primary hover:text-white border border-primary/30 px-2.5 py-1 rounded-md font-semibold transition-all shrink-0 flex items-center gap-0.5"
                            >
                              <BookOpen size={10} /> Issue
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.data?.type === 'stock-alerts' && (
                      <div className="mt-3 space-y-2">
                        {msg.data.items.map((item) => (
                          <div key={item.id} className="bg-surface/50 border border-white/5 rounded-xl p-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="font-semibold text-white text-[11px] truncate">{item.title}</h4>
                              <span className={`text-[10px] ${item.available === 0 ? 'text-red-400 font-semibold' : 'text-amber-400 font-medium'}`}>
                                {item.available === 0 ? 'Out of stock' : `${item.available} / ${item.quantity} available`}
                              </span>
                            </div>
                            <AlertCircle size={14} className={item.available === 0 ? 'text-red-400' : 'text-amber-400'} />
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.data?.type === 'readers' && (
                      <div className="mt-3 space-y-2">
                        {msg.data.items.map((reader, idx) => (
                          <div key={idx} className="bg-surface/50 border border-white/5 rounded-xl p-2.5 flex items-center justify-between">
                            <div className="min-w-0">
                              <h4 className="font-semibold text-white text-[11px] truncate">{reader.name}</h4>
                              <p className="text-[9px] text-textMuted truncate">{reader.email}</p>
                            </div>
                            <span className="bg-purple-500/20 text-purple-400 text-[9px] border border-purple-500/30 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                              <Users size={8} /> {reader.count} issued
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Suggestion Chips */}
                  {msg.suggestions && (
                    <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                      {msg.suggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSend(suggestion)}
                          className="bg-surface hover:bg-border text-textMuted hover:text-white border border-white/5 rounded-full px-3 py-1 text-[10px] transition-all"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              
              {loading && (
                <div className="flex items-center gap-2 text-xs text-textMuted">
                  <div className="p-1.5 rounded-lg bg-surface border border-white/5">
                    <Loader2 size={12} className="animate-spin text-primary" />
                  </div>
                  <span>Athena is processing...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t border-white/10 bg-surfaceLight/30 flex gap-2"
            >
              <input
                type="text"
                placeholder="Ask Athena (e.g. recommend business books)..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 input-field py-2 px-3 text-xs placeholder:text-[11px] placeholder:text-textMuted/70"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !inputValue.trim()}
                className="bg-primary hover:bg-primaryHover text-white p-2 rounded-xl transition-all shrink-0 flex items-center justify-center disabled:opacity-50 disabled:hover:bg-primary"
              >
                <Send size={14} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated issue modal inside chatbot context */}
      <IssueBookModal
        isOpen={isIssueModalOpen}
        onClose={() => {
          setIsIssueModalOpen(false);
          setIssueBookId('');
        }}
        preSelectedBookId={issueBookId}
      />
    </>
  );
};

export default LibrarianAI;
