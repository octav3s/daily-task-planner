
import { Folder, Laptop, Globe } from "lucide-react";

function ProjectList() {
  const projects = [
    {
      id: 1,
      name: "College Management System",
      tasks: 4,
      icon: <Laptop size={22} />
    },
    {
      id: 2,
      name: "Portfolio Website",
      tasks: 3,
      icon: <Globe size={22} />
    }
  ];

  return (
    <div className="content-card project-card">
      <div className="card-header">
        <h2>
          <Folder size={21} />
          My Projects
        </h2>
      </div>

      <div className="project-list">
        {projects.map((project) => (
          <div className="project-item" key={project.id}>
            <div className="project-icon">
              {project.icon}
            </div>

            <div className="project-info">
              <h4>{project.name}</h4>
              <p>{project.tasks} tasks</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProjectList;
