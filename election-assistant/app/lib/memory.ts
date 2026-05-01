import { db } from "./firebase";
import { collection, query, orderBy, limit, getDocs, addDoc, serverTimestamp } from "firebase/firestore";

export type Message = {
  role: "user" | "model";
  parts: { text: string }[];
};

export async function getConversationHistory(userId: string, limitCount: number = 10): Promise<Message[]> {
  try {
    const historyRef = collection(db, "users", userId, "chat_history");
    const q = query(historyRef, orderBy("timestamp", "desc"), limit(limitCount));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs
      .map(doc => ({
        role: doc.data().role as "user" | "model",
        parts: [{ text: doc.data().text }]
      }))
      .reverse();
  } catch (error) {
    console.error("Error fetching history:", error);
    return [];
  }
}

export async function saveMessage(userId: string, role: "user" | "model", text: string) {
  try {
    const historyRef = collection(db, "users", userId, "chat_history");
    await addDoc(historyRef, {
      role,
      text,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error("Error saving message:", error);
  }
}
