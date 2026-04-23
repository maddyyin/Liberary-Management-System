import React, { useState, useEffect } from 'react';
import { X, Loader2, User, Mail, Phone, Hash } from 'lucide-react';
import { addReader, updateReader } from '../../services/userService';
import toast from 'react-hot-toast';
import { sendWelcomeEmail } from '../../services/emailService';
import { addNotification } from '../../services/notificationService';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

const ReaderModal = ({ isOpen, onClose, reader, readers = [] }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    membershipId: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (reader) {
      setFormData({
        name: reader.name || '',
        email: reader.email || '',
        phone: reader.phone || '',
        membershipId: reader.membershipId || ''
      });
    } else {
      let nextId = 'MEM-001';
      if (readers.length > 0) {
        const seqs = readers
          .map(r => r.membershipId)
          .filter(id => id && id.startsWith('MEM-'))
          .map(id => parseInt(id.replace('MEM-', ''), 10))
          .filter(num => !isNaN(num));
        
        if (seqs.length > 0) {
          const maxSeq = Math.max(...seqs);
          nextId = `MEM-${String(maxSeq + 1).padStart(3, '0')}`;
        }
      }

      setFormData({
        name: '',
        email: '',
        phone: '+91 ',
        membershipId: nextId
      });
    }
  }, [reader, isOpen, readers]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (reader?.id) {
        const { error } = await updateReader(reader.id, formData);
        setLoading(false);
        if (error) toast.error(error);
        else {
          toast.success('Reader updated!');
          onClose();
        }
      } else {
        const { error } = await addReader(formData);
        setLoading(false);
        if (error) throw new Error(error);
        toast.success('Reader added successfully');
        
        // Send Welcome Email
        const emailRes = await sendWelcomeEmail(formData);
        if (emailRes.success) {
          toast.success("Welcome email sent!");
        } else if (emailRes.reason !== "missing_credentials") {
          toast.error(`Email failed: ${emailRes.error}`);
        }
        
        addNotification(`New member added: ${formData.name}`, 'info');
        onClose();
      }
    } catch (error) {
      toast.error(error.message);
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
              <h2 className="text-xl font-bold text-white relative z-10">
                {reader ? 'Edit Reader' : 'Add New Reader'}
              </h2>
              <button 
                onClick={onClose}
                className="p-2 text-textMuted hover:text-white transition-colors rounded-lg hover:bg-white/5 relative z-10"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5" />
                  <input
                    type="text"
                    required
                    className="input-field pl-10"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5" />
                  <input
                    type="email"
                    required
                    className="input-field pl-10"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted ml-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5" />
                  <input
                    type="tel"
                    required
                    className="input-field pl-10"
                    placeholder="+91 9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-textMuted ml-1">Membership ID</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted w-5 h-5" />
                  <input
                    type="text"
                    required
                    className="input-field pl-10 bg-surface/50 text-textMuted cursor-not-allowed"
                    placeholder="MEM-001"
                    value={formData.membershipId}
                    readOnly
                  />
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
                  disabled={loading}
                  className="flex-1 btn-primary flex justify-center items-center"
                >
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {reader ? 'Update Reader' : 'Add Reader'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReaderModal;
