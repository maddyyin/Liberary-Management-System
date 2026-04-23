import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { addBook, updateBook } from '../../services/bookService';
import toast from 'react-hot-toast';
import { addNotification } from '../../services/notificationService';

const BookModal = ({ isOpen, onClose, book }) => {
  const isEditing = !!book;
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    category: '',
    quantity: ''
  });

  useEffect(() => {
    if (book) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        title: book.title || '',
        author: book.author || '',
        category: book.category || '',
        quantity: book.quantity ? book.quantity.toString() : ''
      });
    } else {
      setFormData({ title: '', author: '', category: '', quantity: '' });
    }
  }, [book, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (isEditing) {
      // Manage quantity changes (adjust available count simply by ratio, or just strict)
      let additionalData = { ...formData };
      
      // Basic logic to prevent available count from breaking when updating quantity
      if (Number(formData.quantity) < Number(book.quantity)) {
         let diff = Number(book.quantity) - Number(formData.quantity);
         additionalData.available = Math.max(0, Number(book.available) - diff);
      } else if (Number(formData.quantity) > Number(book.quantity)) {
         let diff = Number(formData.quantity) - Number(book.quantity);
         additionalData.available = Number(book.available) + diff;
      }

      const { error } = await updateBook(book.id, additionalData);
      setLoading(false);
      
      if (error) {
        toast.error(error);
      } else {
        toast.success("Book updated!");
        onClose();
      }
    } else {
      const { error } = await addBook(formData);
      setLoading(false);
      
      if (error) {
        toast.error(error);
      } else {
        toast.success("Book added to inventory!");
        addNotification(`New book added: ${formData.title}`, 'info');
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="glass-card w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            {isEditing ? 'Edit Book' : 'Add New Book'}
          </h2>
          <button 
            onClick={onClose}
            disabled={loading}
            className="p-2 text-textMuted hover:text-white rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto w-full">
          <form id="book-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-textMuted">Title</label>
              <input 
                type="text" 
                required 
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="input-field" 
                placeholder="Book title"
                disabled={loading}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-textMuted">Author</label>
              <input 
                type="text" 
                required 
                value={formData.author}
                onChange={(e) => setFormData({...formData, author: e.target.value})}
                className="input-field" 
                placeholder="Author name"
                disabled={loading}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted">Category</label>
                <select 
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="input-field appearance-none bg-surface"
                  disabled={loading}
                >
                  <option value="" disabled>Select category</option>
                  <option value="Fiction">Fiction</option>
                  <option value="Non-Fiction">Non-Fiction</option>
                  <option value="Science Fiction">Science Fiction</option>
                  <option value="Technology">Technology</option>
                  <option value="History">History</option>
                  <option value="Mystery">Mystery</option>
                  <option value="Romance">Romance</option>
                  <option value="Thriller">Thriller</option>
                  <option value="Biography">Biography</option>
                  <option value="Self-Help">Self-Help</option>
                  <option value="Fantasy">Fantasy</option>
                  <option value="Horror">Horror</option>
                  <option value="Poetry">Poetry</option>
                  <option value="Business">Business</option>
                  <option value="Art">Art</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted">Total Quantity</label>
                <input 
                  type="number" 
                  min="1"
                  required 
                  value={formData.quantity}
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  className="input-field" 
                  placeholder="e.g. 5"
                  disabled={loading}
                />
              </div>
            </div>
          </form>
        </div>
        
        <div className="p-6 border-t border-white/10 bg-surfaceLight/30 flex justify-end gap-3">
          <button onClick={onClose} type="button" className="btn-secondary" disabled={loading}>
            Cancel
          </button>
          <button type="submit" form="book-form" className="btn-primary flex items-center justify-center gap-2" disabled={loading}>
             {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
             {isEditing ? 'Save Changes' : 'Add Book'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookModal;
