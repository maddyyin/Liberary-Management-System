import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Loader2, Users, Download } from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import ReaderModal from '../components/Modals/ReaderModal';
import ConfirmDeleteReaderModal from '../components/Modals/ConfirmDeleteReaderModal';

const Readers = () => {
  const [readers, setReaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  const [isReaderModalOpen, setIsReaderModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedReader, setSelectedReader] = useState(null);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Real-time Firestore Listener
  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('name'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const readersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReaders(readersData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching readers:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredReaders = readers.filter(reader => {
    const search = debouncedSearch.toLowerCase();
    return (
      (reader.name?.toLowerCase() || '').includes(search) || 
      (reader.email?.toLowerCase() || '').includes(search) ||
      (reader.membershipId?.toLowerCase() || '').includes(search)
    );
  });

  const handleAddReader = () => {
    setSelectedReader(null);
    setIsReaderModalOpen(true);
  };

  const handleEditReader = (reader) => {
    setSelectedReader(reader);
    setIsReaderModalOpen(true);
  };

  const handleDeleteReader = (reader) => {
    setSelectedReader(reader);
    setIsDeleteModalOpen(true);
  };

  const exportToCSV = () => {
    const headers = ['Name,Email,Phone,MembershipID,Status\n'];
    const csvData = readers.map(r => `"${r.name}","${r.email}","${r.phone}","${r.membershipId}","${r.status || 'active'}"\n`);
    const blob = new Blob([headers, ...csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'library_readers.csv';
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
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">Manage Readers</h1>
          <p className="text-textMuted">View, add, edit, or delete library members.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={exportToCSV} className="btn-secondary flex items-center gap-2">
            <Download size={20} />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button onClick={handleAddReader} className="btn-primary flex items-center gap-2">
            <Plus size={20} />
            <span>Add New Reader</span>
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted h-5 w-5" />
            <input 
              type="text" 
              placeholder="Search by name, email, or ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-surfaceLight/50 border-b border-white/5">
                <th className="py-4 px-6 text-sm font-medium text-textMuted">Member</th>
                <th className="py-4 px-6 text-sm font-medium text-textMuted">Contact Info</th>
                <th className="py-4 px-6 text-sm font-medium text-textMuted">Membership ID</th>
                <th className="py-4 px-6 text-sm font-medium text-textMuted">Status</th>
                <th className="py-4 px-6 text-sm font-medium text-textMuted text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReaders.map((reader) => (
                <tr key={reader.id} className="border-b border-white/5 hover:bg-surfaceLight/30 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shadow-lg">
                        {reader.name ? reader.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="font-medium text-white">{reader.name}</div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-textMain text-sm">{reader.email}</div>
                    <div className="text-textMuted text-xs mt-1">{reader.phone}</div>
                  </td>
                  <td className="py-4 px-6 text-textMain font-mono text-sm">
                    {reader.membershipId}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${reader.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                      {reader.status || 'Active'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleEditReader(reader)}
                        className="p-2 text-textMuted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDeleteReader(reader)}
                        className="p-2 text-textMuted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              
              {filteredReaders.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-textMuted">
                    <div className="flex flex-col items-center justify-center">
                      <div className="bg-surface p-4 rounded-full mb-4 inline-flex shadow-lg mt-2">
                        <Users size={32} className="text-textMuted" />
                      </div>
                      <h3 className="text-lg font-medium text-white mb-1">No readers found</h3>
                      <p>Try adjusting your search criteria or add a new reader.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ReaderModal 
        isOpen={isReaderModalOpen} 
        onClose={() => setIsReaderModalOpen(false)} 
        reader={selectedReader} 
        readers={readers}
      />
      <ConfirmDeleteReaderModal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        reader={selectedReader} 
      />
    </div>
  );
};

export default Readers;
