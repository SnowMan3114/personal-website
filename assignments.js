import { db } from "./firebase.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const form = document.getElementById("assignment-submit-form");
const statusBox = document.getElementById("assignment-submit-status");
const submitButton = document.getElementById("assignment-submit-button");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  submitButton.disabled = true;
  statusBox.textContent = "Submitting your work securely…";
  statusBox.className = "admin-status";
  const data = new FormData(form);
  const payload = {
    name: String(data.get("name") || "").trim(),
    email: String(data.get("email") || "").trim(),
    level: String(data.get("level") || "").trim(),
    subject: String(data.get("subject") || "").trim(),
    topic: String(data.get("topic") || "").trim(),
    question: String(data.get("question") || "").trim(),
    driveLink: String(data.get("driveLink") || "").trim(),
    status: "Pending",
    createdAt: serverTimestamp()
  };
  try {
    await addDoc(collection(db, "portfolioAssignments"), payload);
    form.reset();
    statusBox.textContent = "Thank you! Your assignment has been submitted. It is now marked Pending for review.";
    statusBox.className = "admin-status success";
  } catch (error) {
    console.error("Assignment submission failed:", error);
    statusBox.textContent = "We could not submit your work. Please check your connection and try again.";
    statusBox.className = "admin-status error";
  } finally {
    submitButton.disabled = false;
  }
});
