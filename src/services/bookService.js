import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  getDocs,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase/config';

const BOOKS_COLLECTION = 'books';

export const addBook = async (bookData) => {
  try {
    const newBookOptions = {
      ...bookData,
      quantity: Number(bookData.quantity),
      available: Number(bookData.quantity), // Initially all available
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(collection(db, BOOKS_COLLECTION), newBookOptions);
    return { id: docRef.id, error: null };
  } catch (error) {
    return { id: null, error: error.message };
  }
};

export const updateBook = async (bookId, updatedData) => {
  try {
    const bookRef = doc(db, BOOKS_COLLECTION, bookId);
    
    // Ensure numbers are properly typed
    const payload = { ...updatedData };
    if (payload.quantity !== undefined) payload.quantity = Number(payload.quantity);
    if (payload.available !== undefined) payload.available = Number(payload.available);

    // If both are present, clamp available to not exceed quantity
    if (payload.available !== undefined && payload.quantity !== undefined) {
      payload.available = Math.min(payload.available, payload.quantity);
    } else if (payload.available !== undefined) {
      // Only available is being set — fetch current quantity to clamp
      const snap = await getDoc(bookRef);
      if (snap.exists()) {
        const qty = Number(snap.data().quantity) || 0;
        payload.available = Math.min(payload.available, qty);
      }
    }

    await updateDoc(bookRef, payload);
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const deleteBook = async (bookId) => {
  try {
    await deleteDoc(doc(db, BOOKS_COLLECTION, bookId));
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const toggleBookmark = async (bookId, currentStatus) => {
  try {
    const bookRef = doc(db, BOOKS_COLLECTION, bookId);
    await updateDoc(bookRef, { isBookmarked: !currentStatus });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

/**
 * One-time repair: clamp available to quantity for all books where available > quantity
 */
export const repairBooksData = async () => {
  try {
    const snapshot = await getDocs(collection(db, BOOKS_COLLECTION));
    const repairs = [];
    snapshot.docs.forEach(docSnap => {
      const data = docSnap.data();
      const qty  = Number(data.quantity)  || 0;
      const avail = Number(data.available) || 0;
      if (avail > qty) {
        repairs.push(updateDoc(doc(db, BOOKS_COLLECTION, docSnap.id), { available: qty }));
      }
    });
    await Promise.all(repairs);
    return { fixed: repairs.length, error: null };
  } catch (error) {
    return { fixed: 0, error: error.message };
  }
};
