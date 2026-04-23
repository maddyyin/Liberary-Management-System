import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase/config';

const USERS_COLLECTION = 'users';

export const addReader = async (readerData) => {
  try {
    const newReaderData = {
      ...readerData,
      createdAt: serverTimestamp(),
      status: 'active'
    };
    const docRef = await addDoc(collection(db, USERS_COLLECTION), newReaderData);
    return { id: docRef.id, error: null };
  } catch (error) {
    return { id: null, error: error.message };
  }
};

export const updateReader = async (readerId, updatedData) => {
  try {
    const readerRef = doc(db, USERS_COLLECTION, readerId);
    await updateDoc(readerRef, updatedData);
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const deleteReader = async (readerId) => {
  try {
    await deleteDoc(doc(db, USERS_COLLECTION, readerId));
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};
