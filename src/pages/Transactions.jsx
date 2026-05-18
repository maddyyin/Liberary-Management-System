import React, { useState, useEffect } from 'react';
import { Search, ArrowLeftRight, CheckCircle, Clock, AlertCircle, Loader2, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';
import IssueBookModal from '../components/Modals/IssueBookModal';
import { returnBook } from '../services/transactionService';
import toast from 'react-hot-toast';
import { addNotification } from '../services/notificationService';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [booksMap, setBooksMap] = useState({});
  const [usersMap, setUsersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [isClearing, setIsClearing] = useState(false);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Load static data mappings (Books and Users)
  useEffect(() => {
    const fetchMappings = async () => {
      try {
        const [booksSnap, usersSnap] = await Promise.all([
          getDocs(collection(db, 'books')),
          getDocs(collection(db, 'users'))
        ]);
        
        const bMap = {};
        booksSnap.forEach(doc => { bMap[doc.id] = doc.data(); });
        setBooksMap(bMap);

        const uMap = {};
        usersSnap.forEach(doc => { uMap[doc.id] = doc.data(); });
        setUsersMap(uMap);
      } catch (error) {
        console.error("Error fetching mappings:", error);
      }
    };
    fetchMappings();
  }, []);

  // Real-time Firestore Listener for transactions
  useEffect(() => {
    const q = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTransactions(txData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching transactions:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleReturnBook = async (tx) => {
    const book = booksMap[tx.bookId];
    if (!book) return toast.error("Book data not found.");

    setProcessingId(tx.id);
    try {
      const { error } = await returnBook(tx.id, tx.bookId);
      if (error) throw new Error(error);
      toast.success("Book returned successfully!");
      addNotification(`Book returned by ${tx.userName || 'member'} (${book.title})`, 'success');

    } catch (error) {
      toast.error(error.message);
    } finally {
      setProcessingId(null);
    }
  };

  const handleClearTransactions = async () => {
    if (transactions.length === 0) return toast.error('No transactions to clear.');

    // Build CSV content
    const headers = 'Book,Reader,Issue Date,Due Date,Return Date,Status\n';
    const rows = transactions.map(tx => {
      const book   = booksMap[tx.bookId]?.title  || 'Unknown';
      const reader = usersMap[tx.userId]?.name   || 'Unknown';
      const issue  = tx.issueDate  ? new Date(tx.issueDate).toLocaleDateString()  : '';
      const due    = tx.dueDate    ? new Date(tx.dueDate).toLocaleDateString()    : '';
      const ret    = tx.returnDate ? new Date(tx.returnDate).toLocaleDateString() : '';
      return `"${book}","${reader}","${issue}","${due}","${ret}","${tx.status || ''}"`;
    }).join('\n');
    const csvContent = headers + rows;

    // Open Save As dialog using File System Access API (Chrome/Edge), fallback for others
    try {
      if (window.showSaveFilePicker) {
        const fileHandle = await window.showSaveFilePicker({
          suggestedName: `transactions_${new Date().toISOString().split('T')[0]}.csv`,
          types: [{ description: 'CSV Files', accept: { 'text/csv': ['.csv'] } }]
        });
        const writable = await fileHandle.createWritable();
        await writable.write(csvContent);
        await writable.close();
      } else {
        // Fallback: auto-download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
      }
    } catch (err) {
      if (err.name === 'AbortError') return; // user cancelled the save dialog
      toast.error(`Export failed: ${err.message}`);
      return;
    }

    // Delete all transactions from Firestore
    setIsClearing(true);
    try {
      const snap = await getDocs(collection(db, 'transactions'));
      await Promise.all(snap.docs.map(d => deleteDoc(doc(db, 'transactions', d.id))));
      toast.success(`Exported and cleared ${snap.size} transaction(s).`);
      addNotification(`Transaction history cleared (${snap.size} records archived).`, 'info');
    } catch (err) {
      toast.error(`Delete failed: ${err.message}`);
    } finally {
      setIsClearing(false);
    }
  };

  const filteredData = transactions.map(tx => {
    const book = booksMap[tx.bookId];
    const user = usersMap[tx.userId];
    return {
      ...tx,
      bookName: book?.title || 'Unknown Book',
      userName: user?.name || 'Unknown User'
    };
  }).filter(tx => 
    tx.bookName.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
    tx.userName.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">Transactions</h1>
          <p className="text-textMuted">Manage book issuing and returns.</p>
        </div>
        <div className="flex gap-3">
          {transactions.length > 0 && (
            <button
              onClick={handleClearTransactions}
              disabled={isClearing}
              className="btn-secondary flex items-center gap-2 border-red-500/30 text-red-400 hover:bg-red-500/10"
            >
              {isClearing ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
              <span>Clear History</span>
            </button>
          )}
          <button onClick={() => setIsIssueModalOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus size={20} />
            <span>Issue Book</span>
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted h-5 w-5" />
            <input 
              type="text" 
              placeholder="Search by book or reader name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-surfaceLight/50 border-b border-white/5">
                <th className="py-4 px-6 text-sm font-medium text-textMuted">Book</th>
                <th className="py-4 px-6 text-sm font-medium text-textMuted">Reader</th>
                <th className="py-4 px-6 text-sm font-medium text-textMuted">Issue Date</th>
                <th className="py-4 px-6 text-sm font-medium text-textMuted">Due Date</th>
                <th className="py-4 px-6 text-sm font-medium text-textMuted">Status</th>
                <th className="py-4 px-6 text-sm font-medium text-textMuted text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((tx) => {
                const now = new Date();
                const dueDate = new Date(tx.dueDate);
                const isOverdue = tx.status === 'issued' && now > dueDate;

                return (
                  <tr key={tx.id} className={`border-b border-white/5 hover:bg-surfaceLight/30 transition-colors ${isOverdue ? 'bg-red-500/5' : ''}`}>
                    <td className="py-4 px-6">
                      <div className="font-medium text-white">{tx.bookName}</div>
                    </td>
                    <td className="py-4 px-6 text-textMain">{tx.userName}</td>
                    <td className="py-4 px-6 text-textMuted text-sm">
                      {new Date(tx.issueDate).toLocaleDateString()}
                    </td>
                    <td className={`py-4 px-6 text-sm font-medium ${isOverdue ? 'text-red-400' : 'text-textMuted'}`}>
                      {new Date(tx.dueDate).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      {tx.status === 'issued' ? (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${isOverdue ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
                          {isOverdue ? 'Overdue' : 'Issued'}
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-xs font-medium">
                          Returned
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      {tx.status === 'issued' ? (
                        <button 
                          onClick={() => handleReturnBook(tx)}
                          disabled={processingId === tx.id}
                          className="btn-secondary py-1 px-3 text-sm flex items-center gap-2 ml-auto"
                        >
                          {processingId === tx.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCcw size={14} />}
                          Return
                        </button>
                      ) : (
                        <span className="text-textMuted text-sm">
                          {new Date(tx.returnDate).toLocaleDateString()}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-textMuted">
                    <div className="flex flex-col items-center justify-center">
                      <div className="bg-surface p-4 rounded-full mb-4 inline-flex shadow-lg mt-2">
                        <ArrowLeftRight size={32} className="text-textMuted" />
                      </div>
                      <h3 className="text-lg font-medium text-white mb-1">No transactions found</h3>
                      <p>Issue a book to generate a transaction.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <IssueBookModal 
        isOpen={isIssueModalOpen} 
        onClose={() => setIsIssueModalOpen(false)} 
      />
    </div>
  );
};

export default Transactions;
