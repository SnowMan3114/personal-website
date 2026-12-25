// To add an app or project, copy one project object below and edit its details.
// Leave demo as an empty string until you have a public app/demo link.
const projects = [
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
if (projectList) {
  projectList.innerHTML = projects.map((project, index) => {
    const tags = project.technologies.map((technology) => `<span class="project-tag">${technology}</span>`).join("");
    const demoLink = project.demo ? `<a class="text-link" href="${project.demo}" target="_blank" rel="noopener noreferrer">Open project ↗</a>` : "";
    return `<article class="project-card"><div class="project-visual"><span>PROJECT ${String(index + 1).padStart(2, "0")}</span><strong>${project.title}</strong><small>${project.category}</small></div><div class="project-content"><div class="project-status">${project.status}</div><h3>${project.title}</h3><p>${project.description}</p><div class="project-tags">${tags}</div><div class="project-links"><a class="text-link" href="${project.source}" target="_blank" rel="noopener noreferrer">View source code ↗</a>${demoLink}</div></div></article>`;
  }).join("");
}