import { collection, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';

const NOTIFICATIONS_COLLECTION = 'notifications';

/**
 * Add a new notification to Firestore
 * @param {string} text - The notification message
 * @param {string} type - The type of notification: 'info', 'success', 'warning', 'error'
 */
export const addNotification = async (text, type = 'info') => {
  try {
    await addDoc(collection(db, NOTIFICATIONS_COLLECTION), {
      text,
      type,
      createdAt: serverTimestamp(),
      read: false
    });
    return { error: null };
  } catch (error) {
    console.error('Failed to add notification:', error);
    return { error: error.message };
  }
};

export const deleteNotification = async (id) => {
  try {
    await deleteDoc(doc(db, NOTIFICATIONS_COLLECTION, id));
    return { error: null };
  } catch (error) {
    console.error('Failed to delete notification:', error);
    return { error: error.message };
  }
};
