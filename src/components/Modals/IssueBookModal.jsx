import React, { useState, useEffect } from 'react';
import { X, Loader2, Book, User } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { issueBook } from '../../services/transactionService';
import toast from 'react-hot-toast';
import { addNotification } from '../../services/notificationService';
import { sendBookIssuedEmail } from '../../services/emailService';

const IssueBookModal = ({ isOpen, onClose, preSelectedBookId }) => {
  const [loading, setLoading] = useState(false);
  const [books, setBooks] = useState([]);
  const [readers, setReaders] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState('');
  const [selectedReaderId, setSelectedReaderId] = useState('');
  const [fetchingData, setFetchingData] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchData();
      setSelectedBookId(preSelectedBookId || '');
      setSelectedReaderId('');
    }
  }, [isOpen, preSelectedBookId]);

  const fetchData = async () => {
    setFetchingData(true);
    try {
      // Fetch only available books
      const booksQuery = query(collection(db, 'books'), where('available', '>', 0));
      const booksSnapshot = await getDocs(booksQuery);
      setBooks(booksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a,b) => a.title.localeCompare(b.title)));

      // Fetch active readers
      const readersQuery = query(collection(db, 'users'), where('status', '==', 'active'));
      const readersSnapshot = await getDocs(readersQuery);
      setReaders(readersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a,b) => a.name.localeCompare(b.name)));
    } catch (err) {
      console.error(err);
      toast.error('Failed to load books or readers');
    } finally {
      setFetchingData(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBookId || !selectedReaderId) {
      return toast.error('Please select both a book and a reader');
    }

    const selectedBook = books.find(b => b.id === selectedBookId);
    if (!selectedBook) return;

    setLoading(true);
    try {
      const res = await issueBook(selectedReaderId, selectedBookId);
      if (res.error) {
        toast.error(res.error);
      } else {
        const selectedReader = readers.find(r => r.id === selectedReaderId);
        const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
        toast.success('Book issued successfully!');
        addNotification(`Book issued to ${selectedReader ? selectedReader.name : 'member'} (${selectedBook.title})`, 'success');
        
        // Send issued book email
        if (selectedReader?.email) {
          const emailRes = await sendBookIssuedEmail(selectedReader, selectedBook, dueDate);
          if (emailRes.success) {
            toast.success('Issue confirmation email sent!');
          } else if (emailRes.reason !== 'missing_credentials') {
            toast.error(`Email failed: ${emailRes.error}`);
          }
        }
        onClose();
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <motion.div 
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="w-full max-w-md glass-panel rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent pointer-events-none" />
              <h2 className="text-xl font-bold text-white relative z-10">Issue Book</h2>
              <button 
                onClick={onClose}
                className="p-2 text-textMuted hover:text-white transition-colors rounded-lg hover:bg-white/5 relative z-10"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {fetchingData ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-textMuted ml-1">Select Book</label>
                    <div className="relative">
                      <Book className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5 pointer-events-none" />
                      <select
                        className="input-field pl-10 w-full appearance-none bg-surface/50 text-white"
                        value={selectedBookId}
                        onChange={(e) => setSelectedBookId(e.target.value)}
                        required
                      >
                        <option value="" disabled className="bg-surface text-textMuted">Select a book from available inventory</option>
                        {books.map(book => (
                          <option key={book.id} value={book.id} className="bg-surface text-white">
                            {book.title} ({book.available} available)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-textMuted ml-1">Select Reader</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5 pointer-events-none" />
                      <select
                        className="input-field pl-10 w-full appearance-none bg-surface/50 text-white"
                        value={selectedReaderId}
                        onChange={(e) => setSelectedReaderId(e.target.value)}
                        required
                      >
                        <option value="" disabled className="bg-surface text-textMuted">Select an active reader</option>
                        {readers.map(reader => (
                          <option key={reader.id} value={reader.id} className="bg-surface text-white">
                            {reader.name} ({reader.membershipId})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-3">
                    <button 
                      type="button" 
                      onClick={onClose}
                      className="flex-1 btn-secondary"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={loading || books.length === 0 || readers.length === 0}
                      className="flex-1 btn-primary flex justify-center items-center"
                    >
                      {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Issue Book
                    </button>
                  </div>
                </>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IssueBookModal;
