// News route

// Import Express router
import express from 'express';
// Import Firestore from Firebase Admin SDK
import { db } from '../firebase'; 
// Import Python wrapper service
import { runNewsResearchCrew } from '../services/aiAgent.js';

const router = express.Router();

// Function to refresh both medical and patient news
async function refreshNews() {
  // Run Python AI agents (Crew) to fetch fresh news
  const result = await runNewsResearchCrew();
  // Create a Firestore batch for efficient writes
  const batch = db.batch();

  // Save medical news articles into Firestore
  (result.medical_news || []).forEach((article: any) => {
    const id = article.id || `med_${Date.now}`;
    const docRef = db.collection("medical_news").doc(id) // Reference to medical_news collection
    batch.set(docRef, { ...article, id }); // Write article to Firestore
  });

  // Save patient news articles into Firestore
  (result.patient_news || []).forEach((article: any) => {
    const id = article.id || `pat_${Date.now()}`; 
    const docRef = db.collection("patient_news").doc(id); // Reference to patient_news collection
    batch.set(docRef, { ...article, id }); // Write article to Firestore
  });

  // Update metadata doc with flat fields
  const metaRef = db.collection("news_metadata").doc("latest_update");
  await metaRef.set({
    lastMedicalNewsUpdate: new Date(), // Timestamp of medical refresh
    lastPatientNewsUpdate: new Date(), // Timestamp of patient refresh
    medicalNewsCount: (result.medical_news || []).length, // Count of medical articles
    patientNewsCount: (result.patient_news || []).length, // Count of patient articles
    nextScheduledUpdate: new Date(Date.now() + 1000 * 60 * 60 * 24) // Schedule next update (+24h)
  });

  await batch.commit(); // Commit batch write to Firestore

  return result; // Return result for response
}


// Helper function to check if news is stale (>24h) for medical
async function isMedicalStale() {
  const metaRef = db.collection("news_metadata").doc("latest_update"); // Reference metadata doc
  const snap = await metaRef.get(); // Fetch document

  if (!snap.exists) return true; // No metadata doc means stale
  const data = snap.data() as { lastMedicalNewsUpdate?: FirebaseFirestore.Timestamp };
  const lastMedical = data?.lastMedicalNewsUpdate; // Get timestamp field
  if (!lastMedical) return true; // Missing timestamp means stale
  
  const updatedAt = lastMedical.toDate(); 
  const diffHours = (Date.now() - updatedAt.getTime()) / (1000 * 60 * 60); // Calculate hours difference
  return diffHours > 24; // True if older than 24h
}

// Helper function to check if news is stale (>24h) for patient
async function isPatientStale() {
  const metaRef = db.collection("news_metadata").doc("latest_update");
  const snap = await metaRef.get(); // Fetch document
  
  if (!snap.exists) return true;
  const data = snap.data() as { lastPatientNewsUpdate?: FirebaseFirestore.Timestamp };
  const lastPatient = data?.lastPatientNewsUpdate;
  if (!lastPatient) return true;

  const updatedAt = lastPatient.toDate();
  const diffHours = (Date.now() - updatedAt.getTime()) / (1000 * 60 *60);
  return diffHours > 24; // True if older than 24h
}

// GET endpoint for medical news refresh
router.get("/news/medical", async(_req, res) => {
  try {
    const stale = await isMedicalStale(); // Check stainless
    if (stale) {
      const result = await refreshNews(); // Refresh news via AI Agents
      return res.json({ status: "refreshed", medicalCount: (result.medical_news || []).length });
    }
    return res.json({ status: "fresh" }); // Already fresh
  } catch (err){
    console.error(err);
    return res.status(500).json({ error: "Failed to process medical news" });
  }
});

// GET endpoint for patient news refresh 
router.get("/news/patient", async (_req, res) => {
  try {
    const stale = await isPatientStale(); // Check staleness
    if (stale) {
      const result = await refreshNews(); // Refresh news via AI Agents
      return res.json({ status: "refreshed", patientCount: (result.patient_news || []).length });
    }
    return res.json({ status: "fresh" }); // Already fresh
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to process patient news'});
  }
});






// Export router so it can be mounted in index.ts
export default router;