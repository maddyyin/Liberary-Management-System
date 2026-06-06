import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Loader2, Download, Star, LayoutGrid, List } from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { toggleBookmark, repairBooksData } from '../services/bookService';
import toast from 'react-hot-toast';
import BookModal from '../components/Modals/BookModal';
import ConfirmDeleteModal from '../components/Modals/ConfirmDeleteModal';
import BookCard3D from '../components/BookCard3D';
import IssueBookModal from '../components/Modals/IssueBookModal';

const ManageBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [isRepairing, setIsRepairing] = useState(false);

  const [viewMode, setViewMode] = useState('bookshelf'); // 'bookshelf' or 'table'
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [issueBookId, setIssueBookId] = useState('');

  const hasCorruptedBooks = books.some(b => Number(b.available) > Number(b.quantity));

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Real-time Firestore Listener
  useEffect(() => {
    const q = query(collection(db, 'books'), orderBy('title'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const booksData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBooks(booksData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching books:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredBooks = books.filter(book => {
    const search = debouncedSearch.toLowerCase();
    return (
      (book.title?.toLowerCase() || '').includes(search) || 
      (book.author?.toLowerCase() || '').includes(search)
    );
  });

  const handleAddBook = () => {
    setSelectedBook(null);
    setIsBookModalOpen(true);
  };

  const handleEditBook = (book) => {
    setSelectedBook(book);
    setIsBookModalOpen(true);
  };

  const handleDeleteBook = (book) => {
    setSelectedBook(book);
    setIsDeleteModalOpen(true);
  };

  const handleToggleBookmark = async (book) => {
    const { error } = await toggleBookmark(book.id, !!book.isBookmarked);
    if (error) {
      toast.error('Failed to update bookmark');
    } else {
      toast.success(book.isBookmarked ? 'Bookmark removed' : 'Book bookmarked!');
    }
  };

  const handleRepairData = async () => {
    setIsRepairing(true);
    const { fixed, error } = await repairBooksData();
    setIsRepairing(false);
    if (error) {
      toast.error(`Repair failed: ${error}`);
    } else {
      toast.success(`✅ Fixed ${fixed} book(s) — availability is now accurate!`);
    }
  };

  const exportToCSV = () => {
    const headers = ['Title,Author,Category,Quantity,Available\n'];
    const csvData = books.map(b => `"${b.title}","${b.author}","${b.category}",${b.quantity},${b.available}\n`);
    const blob = new Blob([headers, ...csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'books_inventory.csv';
    link.click();
  };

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
          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">Manage Books</h1>
          <p className="text-textMuted">View, add, edit, or delete books from the library inventory.</p>
        </div>
        <div className="flex gap-3">
          {hasCorruptedBooks && (
            <button onClick={handleRepairData} disabled={isRepairing} className="btn-secondary flex items-center gap-2 border-amber-500/40 text-amber-400 hover:bg-amber-500/10">
              {isRepairing ? <Loader2 size={16} className="animate-spin" /> : null}
              Repair Data
            </button>
          )}
          <button onClick={exportToCSV} className="btn-secondary flex items-center gap-2">
            <Download size={20} />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button onClick={handleAddBook} className="btn-primary flex items-center gap-2">
            <Plus size={20} />
            <span>Add New Book</span>
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted h-5 w-5" />
            <input 
              type="text" 
              placeholder="Search by title or author..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="flex bg-surface p-1 rounded-xl border border-white/5 self-stretch sm:self-auto justify-center">
            <button
              onClick={() => setViewMode('bookshelf')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${viewMode === 'bookshelf' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-textMuted hover:text-white'}`}
            >
              <LayoutGrid size={16} />
              Bookshelf
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${viewMode === 'table' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-textMuted hover:text-white'}`}
            >
              <List size={16} />
              Table
            </button>
          </div>
        </div>
        
        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-surfaceLight/50 border-b border-white/5">
                  <th className="py-4 px-6 text-sm font-medium text-textMuted">Title</th>
                  <th className="py-4 px-6 text-sm font-medium text-textMuted">Author</th>
                  <th className="py-4 px-6 text-sm font-medium text-textMuted">Category</th>
                  <th className="py-4 px-6 text-sm font-medium text-textMuted">Availability</th>
                  <th className="py-4 px-6 text-sm font-medium text-textMuted text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map((book) => (
                  <tr key={book.id} className="border-b border-white/5 hover:bg-surfaceLight/30 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-medium text-white">{book.title}</div>
                    </td>
                    <td className="py-4 px-6 text-textMain">{book.author}</td>
                    <td className="py-4 px-6">
                      <span className="bg-surface px-3 py-1 rounded-full text-xs font-medium border border-white/10 text-textMuted">
                        {book.category}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${book.available > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="text-sm">
                          {book.available} / {book.quantity}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleToggleBookmark(book)}
                          className={`p-2 rounded-lg transition-colors ${book.isBookmarked ? 'text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20' : 'text-textMuted hover:text-yellow-400 hover:bg-yellow-400/10'}`}
                          title={book.isBookmarked ? "Remove Bookmark" : "Bookmark Book"}
                        >
                          <Star size={18} fill={book.isBookmarked ? "currentColor" : "none"} />
                        </button>
                        <button 
                          onClick={() => handleEditBook(book)}
                          className="p-2 text-textMuted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          title="Edit Book"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeleteBook(book)}
                          className="p-2 text-textMuted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete Book"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                
                {filteredBooks.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-textMuted">
                      <div className="flex flex-col items-center justify-center">
                        <div className="bg-surface p-4 rounded-full mb-4 inline-flex shadow-lg mt-2">
                          <Search size={32} className="text-textMuted" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-1">No books found</h3>
                        <p>Try adjusting your search criteria or add a new book.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            {filteredBooks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredBooks.map((book) => (
                  <BookCard3D
                    key={book.id}
                    book={book}
                    onEdit={handleEditBook}
                    onDelete={handleDeleteBook}
                    onToggleBookmark={handleToggleBookmark}
                    onIssue={(b) => {
                      setIssueBookId(b.id);
                      setIsIssueModalOpen(true);
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-textMuted">
                <div className="flex flex-col items-center justify-center">
                  <div className="bg-surface p-4 rounded-full mb-4 inline-flex shadow-lg mt-2">
                    <Search size={32} className="text-textMuted" />
                  </div>
                  <h3 className="text-lg font-medium text-white mb-1">No books found</h3>
                  <p>Try adjusting your search criteria or add a new book.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <BookModal 
        isOpen={isBookModalOpen} 
        onClose={() => setIsBookModalOpen(false)} 
        book={selectedBook} 
      />
      <ConfirmDeleteModal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        book={selectedBook} 
      />
      <IssueBookModal 
        isOpen={isIssueModalOpen} 
        onClose={() => {
          setIsIssueModalOpen(false);
          setIssueBookId('');
        }} 
        preSelectedBookId={issueBookId} 
      />
    </div>
  );
};

export default ManageBooks;
