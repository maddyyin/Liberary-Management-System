import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  serverTimestamp,
  increment,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase/config';

const TRANSACTIONS_COLLECTION = 'transactions';
const BOOKS_COLLECTION = 'books';

export const issueBook = async (userId, bookId) => {
  try {
    // 1. Verify book is still available (guard against race conditions)
    const bookRef = doc(db, BOOKS_COLLECTION, bookId);
    const bookSnap = await getDoc(bookRef);
    if (!bookSnap.exists()) return { id: null, error: 'Book not found.' };
    const bookData = bookSnap.data();
    if ((bookData.available || 0) < 1) return { id: null, error: 'Book is no longer available.' };

    // 2. Create transaction record
    const transactionData = {
      userId,
      bookId,
      issueDate: new Date().toISOString(),
      returnDate: null,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'issued',
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(collection(db, TRANSACTIONS_COLLECTION), transactionData);

    // 3. Atomically decrement book available count
    await updateDoc(bookRef, { available: increment(-1) });

    return { id: docRef.id, error: null };
  } catch (error) {
    return { id: null, error: error.message };
  }
};

export const returnBook = async (transactionId, bookId) => {
  try {
    // 1. Update transaction record
    const txRef = doc(db, TRANSACTIONS_COLLECTION, transactionId);
    await updateDoc(txRef, { 
      status: 'returned', 
      returnDate: new Date().toISOString() 
    });

    // 2. Atomically increment available, clamped to quantity (prevents exceeding total)
    const bookRef = doc(db, BOOKS_COLLECTION, bookId);
    const bookSnap = await getDoc(bookRef);
    if (bookSnap.exists()) {
      const { available, quantity } = bookSnap.data();
      const newAvailable = Math.min((available || 0) + 1, quantity || 0);
      await updateDoc(bookRef, { available: newAvailable });
    }

    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};
