import React, { useState } from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';
import { deleteReader } from '../../services/userService';
import toast from 'react-hot-toast';

const ConfirmDeleteReaderModal = ({ isOpen, onClose, reader }) => {
  const [loading, setLoading] = useState(false);

  if (!isOpen || !reader) return null;

  const handleDelete = async () => {
    setLoading(true);
    const { error } = await deleteReader(reader.id);
    setLoading(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success("Reader deleted permanently.");
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="glass-card w-full max-w-md overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
             <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
               <AlertTriangle size={24} />
             </div>
             <button 
              onClick={onClose}
              disabled={loading}
              className="p-2 text-textMuted hover:text-white rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          
          <h2 className="text-xl font-bold text-white mb-2">Delete Reader</h2>
          <p className="text-textMuted">
            Are you sure you want to delete <span className="text-white font-medium">"{reader.name}"</span>? 
            This action cannot be undone and will remove the reader from the database.
          </p>
        </div>
        
        <div className="p-6 pt-0 flex justify-end gap-3 mt-4">
          <button onClick={onClose} disabled={loading} className="btn-secondary">
            Cancel
          </button>
          <button onClick={handleDelete} disabled={loading} className="btn-danger flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Delete Reader
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteReaderModal;
