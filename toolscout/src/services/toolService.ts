import { 
  collection, 
  getDocs, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Tool, Review } from '../types';

const TOOLS_COLLECTION = 'tools';
const REVIEWS_COLLECTION = 'reviews';

export const toolService = {
  // Fetch all tools from Firestore
  async getAllTools(): Promise<Tool[]> {
    try {
      const querySnapshot = await getDocs(collection(db, TOOLS_COLLECTION));
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Tool));
    } catch (error) {
      console.error('Error fetching tools:', error);
      return [];
    }
  },

  // Real-time tools listener
  subscribeToTools(callback: (tools: Tool[]) => void) {
    return onSnapshot(collection(db, TOOLS_COLLECTION), (snapshot) => {
      const tools = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Tool));
      callback(tools);
    });
  },

  // Fetch a single tool by ID
  async getToolById(id: string): Promise<Tool | null> {
    try {
      const docRef = doc(db, TOOLS_COLLECTION, id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as unknown as Tool;
      }
      return null;
    } catch (error) {
      console.error('Error fetching tool:', error);
      return null;
    }
  },

  // Add a new tool (Admin only)
  async addTool(tool: Omit<Tool, 'id'>): Promise<string | null> {
    try {
      const docRef = await addDoc(collection(db, TOOLS_COLLECTION), tool);
      return docRef.id;
    } catch (error) {
      console.error('Error adding tool:', error);
      return null;
    }
  },

  // Fetch reviews for a specific tool
  async getReviewsByToolId(toolId: number): Promise<Review[]> {
    try {
      const q = query(
        collection(db, REVIEWS_COLLECTION), 
        where('toolId', '==', toolId),
        orderBy('date', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Review));
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return [];
    }
  },

  // Add a review
  async addReview(review: Omit<Review, 'id'>): Promise<string | null> {
    try {
      const docRef = await addDoc(collection(db, REVIEWS_COLLECTION), {
        ...review,
        uid: auth.currentUser?.uid || null,
        date: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error adding review:', error);
      return null;
    }
  }
};
