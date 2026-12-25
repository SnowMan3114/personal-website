import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const starterProjects = [
  {
    title: "Snow Quiz App",
    category: "Education technology · Android",
    description: "An educational quiz app designed to help learners practise, test their knowledge and improve through interactive learning.",
    status: "In development",
    technologies: ["Android", "JavaScript", "Firebase"],
    source: "https://github.com/SnowMan3114/SnowQuizApp",
    demo: ""
  },
  {
    title: "School Management System",
    category: "Education technology · Web application",
    description: "A software project focused on supporting school administration and management workflows.",
    status: "Project repository",
    technologies: ["Web development"],
    source: "https://github.com/SnowMan3114/School-Management-System",
    demo: ""
  }
];

const projectList = document.querySelector("#project-list");
const safe = (value = "") => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function renderProjects(projects) {
  if (!projectList) return;
  if (!projects.length) {
    projectList.innerHTML = "<p>No projects have been published yet. Please check back soon.</p>";
    return;
  }
  projectList.innerHTML = projects.map((project, index) => {
    const tags = (Array.isArray(project.technologies) ? project.technologies : [])
      .map(technology => `<span class="project-tag">${safe(technology)}</span>`).join("");
    const image = project.image
      ? `<img src="${safe(project.image)}" alt="${safe(project.title)} project image" loading="lazy" style="width:100%;height:190px;object-fit:cover">`
      : "";
    const source = project.source ? `<a class="text-link" href="${safe(project.source)}" target="_blank" rel="noopener noreferrer">View source code ↗</a>` : "";
    const demo = project.demo ? `<a class="text-link" href="${safe(project.demo)}" target="_blank" rel="noopener noreferrer">Open project ↗</a>` : "";
    return `<article class="project-card">${image}<div class="project-visual"><span>PROJECT ${String(index + 1).padStart(2, "0")}</span><strong>${safe(project.title || "Untitled project")}</strong><small>${safe(project.category || "")}</small></div><div class="project-content"><div class="project-status">${safe(project.status || "Project")}</div><h3>${safe(project.title || "Untitled project")}</h3><p>${safe(project.description || "")}</p><div class="project-tags">${tags}</div><div class="project-links">${source}${demo}</div></div></article>`;
  }).join("");
}

async function initialiseProjects() {
  if (!projectList) return;
  try {
    const snapshot = await getDocs(collection(db, "portfolioProjects"));
    if (snapshot.empty) {
      renderProjects(starterProjects);
      return;
    }
    const entries = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    entries.sort((a, b) => (b.updatedAt?.seconds || b.createdAt?.seconds || 0) - (a.updatedAt?.seconds || a.createdAt?.seconds || 0));
    renderProjects(entries);
  } catch (error) {
    console.error("Unable to load portfolio projects from Firebase:", error);
    renderProjects(starterProjects);
  }
}
initialiseProjects();
