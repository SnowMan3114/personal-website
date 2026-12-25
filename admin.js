import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { collection, doc, getDoc, getDocs, addDoc, setDoc, deleteDoc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
const loginView = $("login-view");
const dashboardView = $("dashboard-view");
const loginStatus = $("login-status");
const dashboardStatus = $("dashboard-status");
$("year").textContent = new Date().getFullYear();

function status(el, message, type = "") {
  el.textContent = message;
  el.className = "admin-status" + (type ? " " + type : "");
}

function showLogin(message = "Use your administrator email and password.", type = "") {
  loginView.classList.remove("admin-hidden");
  dashboardView.classList.add("admin-hidden");
  status(loginStatus, message, type);
}

function showDashboard(user) {
  loginView.classList.add("admin-hidden");
  dashboardView.classList.remove("admin-hidden");
  $("signed-in-as").textContent = user.email || "";
}

$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter;
  button.disabled = true;
  status(loginStatus, "Signing in…");
  try {
    await signInWithEmailAndPassword(auth, $("email").value.trim(), $("password").value);
  } catch (error) {
    status(loginStatus, friendlyAuthError(error), "error");
  } finally {
    button.disabled = false;
  }
});

function friendlyAuthError(error) {
  if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password" || error.code === "auth/user-not-found") return "Email or password is incorrect. Please try again.";
  if (error.code === "auth/too-many-requests") return "Too many attempts. Please wait a while and try again.";
  return error.message || "Unable to sign in.";
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    showLogin();
    return;
  }
  try {
    await user.reload();
    await user.getIdToken(true);
    if (!user.emailVerified) {
      await signOut(auth);
      showLogin("Please verify your administrator email address before signing in.", "error");
      return;
    }
    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (!userDoc.exists() || userDoc.data().role !== "admin" || user.email !== "charlestoh1@gmail.com") {
      await signOut(auth);
      showLogin("Access denied. This account is not the authorised portfolio administrator.", "error");
      return;
    }
    showDashboard(user);
    status(dashboardStatus, "Administrator access verified. You can now manage your portfolio.", "success");
    await Promise.all([loadProjects(), loadProfile(), loadMessages(), loadAssignments()]);
  } catch (error) {
    await signOut(auth);
    showLogin("Could not verify administrator access: " + error.message, "error");
  }
});

$("signout-btn").addEventListener("click", () => signOut(auth));
$("cancel-edit").addEventListener("click", resetProjectForm);

function resetProjectForm() {
  $("project-form").reset();
  $("project-id").value = "";
  $("save-project").textContent = "Save project";
}

function projectPayload() {
  return {
    title: $("project-title").value.trim(),
    category: $("project-category").value.trim(),
    description: $("project-description").value.trim(),
    status: $("project-status").value.trim() || "In development",
    technologies: $("project-tech").value.split(",").map(x => x.trim()).filter(Boolean),
    image: $("project-image").value.trim(),
    source: $("project-source").value.trim(),
    demo: $("project-demo").value.trim(),
    updatedAt: serverTimestamp()
  };
}

$("project-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("save-project");
  button.disabled = true;
  try {
    const payload = projectPayload();
    const id = $("project-id").value;
    if (id) await setDoc(doc(db, "portfolioProjects", id), payload, { merge: true });
    else await addDoc(collection(db, "portfolioProjects"), { ...payload, createdAt: serverTimestamp() });
    resetProjectForm();
    status(dashboardStatus, "Project saved successfully.", "success");
    await loadProjects();
  } catch (error) {
    status(dashboardStatus, "Could not save project: " + error.message, "error");
  } finally {
    button.disabled = false;
  }
});

async function loadProjects() {
  const host = $("project-admin-list");
  try {
    const snapshot = await getDocs(collection(db, "portfolioProjects"));
    const docs = snapshot.docs.sort((a,b) => (b.data().updatedAt?.seconds || 0) - (a.data().updatedAt?.seconds || 0));
    if (!docs.length) {
      host.innerHTML = '<p class="admin-muted">No projects have been added through the dashboard yet.</p>';
      return;
    }
    host.innerHTML = docs.map(item => {
      const p = item.data();
      return '<article class="admin-item"><div><h3></h3><p></p></div><div class="admin-actions"><button class="admin-btn secondary edit-project" type="button">Edit</button><button class="admin-btn danger delete-project" type="button">Delete</button></div></article>';
    }).join("");
    [...host.querySelectorAll(".admin-item")].forEach((node, index) => {
      const item = docs[index], p = item.data();
      node.querySelector("h3").textContent = p.title || "Untitled project";
      node.querySelector("p").textContent = p.category || p.description || "";
      node.querySelector(".edit-project").addEventListener("click", () => {
        $("project-id").value = item.id;
        $("project-title").value = p.title || "";
        $("project-category").value = p.category || "";
        $("project-description").value = p.description || "";
        $("project-status").value = p.status || "";
        $("project-tech").value = (p.technologies || []).join(", ");
        $("project-image").value = p.image || "";
        $("project-source").value = p.source || "";
        $("project-demo").value = p.demo || "";
        $("save-project").textContent = "Update project";
        $("project-form").scrollIntoView({ behavior: "smooth", block: "start" });
      });
      node.querySelector(".delete-project").addEventListener("click", async () => {
        if (!confirm("Delete this project from your portfolio?")) return;
        try {
          await deleteDoc(doc(db, "portfolioProjects", item.id));
          status(dashboardStatus, "Project deleted.", "success");
          await loadProjects();
        } catch (error) { status(dashboardStatus, "Could not delete project: " + error.message, "error"); }
      });
    });
  } catch (error) {
    host.textContent = "Could not load projects: " + error.message;
  }
}

$("profile-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await setDoc(doc(db, "portfolioProfile", "main"), {
      name: $("profile-name").value.trim(),
      title: $("profile-title").value.trim(),
      bio: $("profile-bio").value.trim(),
      email: $("profile-email").value.trim(),
      phone: $("profile-phone").value.trim(),
      photo: $("profile-photo").value.trim(),
      updatedAt: serverTimestamp()
    }, { merge: true });
    status(dashboardStatus, "Profile saved successfully.", "success");
  } catch (error) {
    status(dashboardStatus, "Could not save profile: " + error.message, "error");
  }
});

async function loadProfile() {
  try {
    const snap = await getDoc(doc(db, "portfolioProfile", "main"));
    if (!snap.exists()) return;
    const p = snap.data();
    $("profile-name").value = p.name || "Sir Snow";
    $("profile-title").value = p.title || "Computer Scientist & Educator";
    $("profile-bio").value = p.bio || "";
    $("profile-email").value = p.email || "snowgee1@gmail.com";
    $("profile-phone").value = p.phone || "+233249783114";
    $("profile-photo").value = p.photo || "";
  } catch (error) {
    status(dashboardStatus, "Profile could not be loaded: " + error.message, "error");
  }
}

async function loadMessages() {
  const host = $("message-list");
  try {
    const snap = await getDocs(query(collection(db, "portfolioMessages"), orderBy("createdAt", "desc")));
    if (snap.empty) {
      host.innerHTML = '<p class="admin-muted">No contact messages yet.</p>';
      return;
    }
    host.innerHTML = snap.docs.map(() => '<article class="message-card"><strong></strong><small></small><p></p><button class="admin-btn danger" type="button">Delete message</button></article>').join("");
    [...host.querySelectorAll(".message-card")].forEach((node, index) => {
      const item = snap.docs[index], m = item.data();
      node.querySelector("strong").textContent = (m.name || "Visitor") + " · " + (m.email || "");
      node.querySelector("small").textContent = m.createdAt?.toDate ? m.createdAt.toDate().toLocaleString() : "Date unavailable";
      node.querySelector("p").textContent = m.message || "";
      node.querySelector("button").addEventListener("click", async () => {
        if (!confirm("Delete this contact message?")) return;
        try { await deleteDoc(doc(db, "portfolioMessages", item.id)); await loadMessages(); }
        catch (error) { status(dashboardStatus, "Could not delete message: " + error.message, "error"); }
      });
    });
  } catch (error) {
    host.textContent = "Could not load messages: " + error.message;
  }
}


async function loadAssignments() {
  const host = $("assignment-list");
  try {
    const snap = await getDocs(query(collection(db, "portfolioAssignments"), orderBy("createdAt", "desc")));
    if (snap.empty) {
      host.innerHTML = '<p class="admin-muted">No assignment submissions yet.</p>';
      return;
    }
    host.innerHTML = snap.docs.map(() => '<article class="message-card assignment-admin-card"><strong></strong><small></small><p class="assignment-meta"></p><p class="assignment-question"></p><p class="assignment-link"></p><div class="admin-form"><div class="admin-field"><label>Progress</label><select class="assignment-status"><option>Pending</option><option>In Progress</option><option>Answered</option></select></div><div class="admin-field full"><label>Answer to send to learner</label><textarea class="assignment-response" maxlength="3000" placeholder="Write your answer or guidance here…"></textarea></div></div><p class="assignment-delivery admin-muted" aria-live="polite"></p><div class="admin-actions"><button class="admin-btn save-assignment" type="button">Save answer & email learner</button><button class="admin-btn secondary save-progress" type="button">Save progress only</button><button class="admin-btn danger delete-assignment" type="button">Delete</button></div></article>').join("");
    [...host.querySelectorAll(".assignment-admin-card")].forEach((node, index) => {
      const item = snap.docs[index], a = item.data();
      node.querySelector("strong").textContent = (a.name || "Learner") + " · " + (a.email || "");
      node.querySelector("small").textContent = a.createdAt?.toDate ? a.createdAt.toDate().toLocaleString() : "Date unavailable";
      node.querySelector(".assignment-meta").textContent = [a.level, a.subject, a.topic].filter(Boolean).join(" · ");
      node.querySelector(".assignment-question").textContent = a.question || "";
      const link = node.querySelector(".assignment-link");
      if (a.driveLink) {
        const safe = /^https:\/\/drive\.google\.com\//i.test(a.driveLink);
        if (safe) {
          const anchor = document.createElement("a");
          anchor.href = a.driveLink; anchor.target = "_blank"; anchor.rel = "noopener noreferrer";
          anchor.textContent = "Open Google Drive attachment ↗";
          link.appendChild(anchor);
        } else link.textContent = "A link was supplied but is not a Google Drive URL.";
      }
      node.querySelector(".assignment-status").value = ["Pending","In Progress","Answered"].includes(a.status) ? a.status : "Pending";
      node.querySelector(".assignment-response").value = a.response || "";
      const delivery = node.querySelector(".assignment-delivery");
      if (a.emailStatus === "sent") {
        delivery.textContent = "✓ Email accepted by the email service on " + (a.emailSentAt?.toDate ? a.emailSentAt.toDate().toLocaleString() : "the recorded date") + ".";
      } else if (a.emailStatus === "failed") {
        delivery.textContent = "Email not sent. " + (a.emailError || "You can retry.");
      } else if (a.response) {
        delivery.textContent = "Answer saved. Not yet emailed to the learner.";
      } else {
        delivery.textContent = "No answer has been saved yet.";
      }

      node.querySelector(".save-progress").addEventListener("click", async () => {
        const button = node.querySelector(".save-progress");
        button.disabled = true;
        try {
          await setDoc(doc(db, "portfolioAssignments", item.id), {
            status: node.querySelector(".assignment-status").value,
            response: node.querySelector(".assignment-response").value.trim(),
            reviewedAt: serverTimestamp()
          }, { merge: true });
          delivery.textContent = "Answer/progress saved. The learner has not been emailed.";
          status(dashboardStatus, "Assignment answer saved. No email was sent.", "success");
        } catch (error) {
          delivery.textContent = "Save failed: " + error.message;
          status(dashboardStatus, "Could not update assignment: " + error.message, "error");
        } finally { button.disabled = false; }
      });

      node.querySelector(".save-assignment").addEventListener("click", async () => {
        const button = node.querySelector(".save-assignment");
        const response = node.querySelector(".assignment-response").value.trim();
        if (!response) {
          delivery.textContent = "Write an answer before sending.";
          return;
        }
        if (!a.email) {
          delivery.textContent = "No learner email address was provided.";
          return;
        }
        if (!window.emailjs || !window.SIR_SNOW_EMAIL_CONFIG ||
            Object.values(window.SIR_SNOW_EMAIL_CONFIG).some(value => !value || value.startsWith("YOUR_"))) {
          delivery.textContent = "Email service is not configured yet. Your answer has not been emailed.";
          status(dashboardStatus, "Email setup is still required. Your answer has not been sent.", "error");
          return;
        }

        button.disabled = true;
        delivery.textContent = "Saving answer…";
        try {
          await setDoc(doc(db, "portfolioAssignments", item.id), {
            status: "Answered",
            response,
            emailStatus: "pending",
            emailError: "",
            reviewedAt: serverTimestamp()
          }, { merge: true });

          delivery.textContent = "Answer saved. Sending email to " + a.email + "…";
          await window.emailjs.send(
            window.SIR_SNOW_EMAIL_CONFIG.serviceId,
            window.SIR_SNOW_EMAIL_CONFIG.templateId,
            {
              to_email: a.email,
              learner_name: a.name || "Learner",
              assignment_subject: a.subject || "Assignment help",
              assignment_topic: a.topic || "Not specified",
              assignment_question: a.question || "",
              teacher_name: "Sir Snow",
              teacher_email: "snowgee1@gmail.com",
              teacher_response: response
            },
            { publicKey: window.SIR_SNOW_EMAIL_CONFIG.publicKey }
          );

          await setDoc(doc(db, "portfolioAssignments", item.id), {
            emailStatus: "sent",
            emailSentAt: serverTimestamp(),
            emailError: ""
          }, { merge: true });
          delivery.textContent = "✓ Email successfully accepted by the email service for " + a.email + ". This confirms sending acceptance, not that it has reached the inbox.";
          status(dashboardStatus, "Answer saved and email accepted by the email service for " + a.email + ".", "success");
        } catch (error) {
          try {
            await setDoc(doc(db, "portfolioAssignments", item.id), {
              emailStatus: "failed",
              emailError: String(error?.text || error?.message || "Email sending failed").slice(0, 300)
            }, { merge: true });
          } catch (saveError) {
            console.error("Could not record email failure:", saveError);
          }
          delivery.textContent = "Answer saved, but email was NOT sent. Check the email settings and retry. " + (error?.text || error?.message || "");
          status(dashboardStatus, "Answer saved, but email sending failed. The learner has not been confirmed as emailed.", "error");
        } finally {
          button.disabled = false;
        }
      });
      node.querySelector(".delete-assignment").addEventListener("click", async () => {
        if (!confirm("Permanently delete this assignment submission?")) return;
        try { await deleteDoc(doc(db, "portfolioAssignments", item.id)); await loadAssignments(); }
        catch (error) { status(dashboardStatus, "Could not delete assignment: " + error.message, "error"); }
      });
    });
  } catch (error) {
    host.textContent = "Could not load assignments: " + error.message;
  }
}
