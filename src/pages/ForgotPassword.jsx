import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, Mail, ArrowLeft } from 'lucide-react';
import { resetPassword } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success("Password reset email sent!");
      setIsSent(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden px-4">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-600/20 rounded-full blur-[100px]" />

      <div className="w-full max-w-md p-8 glass-panel rounded-3xl relative z-10 shadow-2xl shadow-black/50 mx-4 sm:mx-auto">
        
        <Link to="/" className="inline-flex items-center text-sm font-medium text-textMuted hover:text-white transition-colors mb-6 group">
          <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Login
        </Link>

        <div className="flex flex-col items-center mb-8 text-center mt-2">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 mb-4 transform -rotate-6">
            <BookOpen className="text-white transform rotate-6" size={32} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2">Reset Password</h2>
          <p className="text-textMuted text-sm sm:text-base px-2">
            {!isSent 
              ? "Enter your email address to receive a password reset link." 
              : "Check your email for instructions to reset your password."}
          </p>
        </div>

        {!isSent ? (
          <form onSubmit={handleReset} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-textMuted ml-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-textMuted" />
                </div>
                <input
                  type="email"
                  required
                  className="input-field pl-11 w-full"
                  placeholder="librarian@library.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary text-lg flex justify-center items-center mt-6">
              {loading ? <span className="animate-spin mr-2">⟳</span> : null}
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        ) : (
          <div className="flex flex-col items-center">
             <button 
                onClick={() => navigate('/')} 
                className="w-full btn-secondary text-lg mt-2"
              >
                Return to Sign In
              </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
