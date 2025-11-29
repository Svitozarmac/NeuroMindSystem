// Firestore subscriptions

import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
// import { snapshot } from "node:test";

// Subscribe to medical_news
export function subscribeMedicalNews(callback: any) {
    return onSnapshot(collection(db, "medical_news"), (snapshot) => {
        callback(snapshot.docs.map((doc) => doc.data()));
    });
}

