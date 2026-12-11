"use client";

import { useState, useEffect } from "react";
import type { FormEvent, CSSProperties } from "react";
import { useAppContext } from "./context/AppContext";

type Project = {
  id: number;
  name: string;
  client: string;
  progress: number;
  status: string;
  deadline: string;
};

type Task = {
  id: number;
  title: string;
  assignedTo: string;
  status: string;
};

const inputStyle: CSSProperties = {
  display: "block",
  width: "100%",
  padding: "12px",
  margin: "10px 0 18px",
  border: "1px solid #cbd5e1",
  borderRadius: "7px",
  boxSizing: "border-box",
};

const buttonStyle: CSSProperties = {
  padding: "10px 16px",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer",
  color: "white",
  background: "#2563eb",
};

const cardStyle: CSSProperties = {
  background: "white",
  color: "#1e293b",
  padding: "22px",
  borderRadius: "12px",
  marginBottom: "20px",
};

export default function Home() {
  const { active, setActive } = useAppContext();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: "Design approval", assignedTo: "Engineering Team", status: "Pending" },
    { id: 2, title: "Raw material inspection", assignedTo: "Quality Team", status: "In Progress" },
    { id: 3, title: "Equipment assembly", assignedTo: "Production Team", status: "Pending" },
  ]);

  const [form, setForm] = useState({
    name: "",
    client: "",
    deadline: "",
  });

  const [taskTitle, setTaskTitle] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [search, setSearch] = useState("");
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // GET: Load projects from API

  useEffect(() => {
    async function loadProjects() {
      try {
        setLoading(true);

        const response = await fetch("/api/projects");

        if (!response.ok) {
          throw new Error("Unable to load projects");
        }

        const data = await response.json();
        setProjects(data);
        setError("");
      } catch (err) {
        setError("Could not load projects. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  // POST: Add project

  async function addProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const newProject = {
        name: form.name,
        client: form.client,
        deadline: form.deadline,
        progress: 0,
        status: "In Progress",
      };

      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newProject),
      });

      if (!response.ok) {
        throw new Error("Project could not be added");
      }

      const savedProject = await response.json();

      setProjects((previous) => [...previous, savedProject]);
      setForm({ name: "", client: "", deadline: "" });
      setShowForm(false);
      setError("");
    } catch (err) {
      setError("Unable to add project. Please try again.");
    }
  }

  // DELETE: Remove project

  async function deleteProject(id: number) {
    try {
      const response = await fetch("/api/projects", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      setProjects((previous) =>
        previous.filter((p) => p.id !== id)
      );
      setError("");
    } catch (err) {
      setError("Unable to delete project.");
    }
  }

  // PUT: Update project progress

  async function updateProgress(id: number, progress: number) {
    const project = projects.find((p) => p.id === id);

    if (!project) return;

    const updatedProject = {
      ...project,
      progress,
      status:
        progress === 100
          ? "Completed"
          : progress === 0
            ? "Pending"
            : "In Progress",
    };

    try {
      const response = await fetch("/api/projects", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedProject),
      });

      if (!response.ok) {
        throw new Error("Update failed");
      }

      setProjects((previous) =>
        previous.map((p) =>
          p.id === id ? updatedProject : p
        )
      );

      setError("");
    } catch (err) {
      setError("Unable to update project progress.");
    }
  }

  // TASK MANAGEMENT

  function addTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const newTask: Task = {
      id: Date.now(),
      title: taskTitle,
      assignedTo,
      status: "Pending",
    };

    setTasks((previous) => [...previous, newTask]);
    setTaskTitle("");
    setAssignedTo("");
    setShowTaskForm(false);
  }

  function completeTask(id: number) {
    setTasks((previous) =>
      previous.map((t) =>
        t.id === id ? { ...t, status: "Completed" } : t
      )
    );
  }

  function deleteTask(id: number) {
    setTasks((previous) =>
      previous.filter((t) => t.id !== id)
    );
  }

  const activeProjects = projects.filter(
    (p) => p.status !== "Completed"
  ).length;

  const completedProjects = projects.filter(
    (p) => p.status === "Completed"
  ).length;

  const delayedProjects = projects.filter(
    (p) => p.status === "Delayed"
  ).length;

  const completedTasks = tasks.filter(
    (t) => t.status === "Completed"
  ).length;

  const filteredProjects = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.client.toLowerCase().includes(search.toLowerCase())
  );

  // PROJECT LIST

  function projectList() {
    return filteredProjects.map((project) => (
      <div
        key={project.id}
        style={{
          borderBottom: "1px solid #e2e8f0",
          padding: "18px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div>
            <h3>{project.name}</h3>
            <p style={{ color: "#64748b" }}>{project.client}</p>
            <p style={{ color: "#64748b", fontSize: "13px" }}>
              Deadline: {project.deadline}
            </p>
          </div>

          <strong
            style={{
              color:
                project.status === "Delayed"
                  ? "#dc2626"
                  : project.status === "Completed"
                    ? "#16a34a"
                    : "#2563eb",
            }}
          >
            {project.status}
          </strong>
        </div>

        <div
          style={{
            background: "#e2e8f0",
            height: "9px",
            borderRadius: "10px",
            marginTop: "15px",
          }}
        >
          <div
            style={{
              width: `${project.progress}%`,
              height: "9px",
              background: "#2563eb",
              borderRadius: "10px",
            }}
          />
        </div>

        <p style={{ color: "#64748b" }}>
          {project.progress}% completed
        </p>

        <input
          type="range"
          min="0"
          max="100"
          value={project.progress}
          onChange={(e) =>
            updateProgress(project.id, Number(e.target.value))
          }
          style={{ width: "100%" }}
        />

        <button
          onClick={() => deleteProject(project.id)}
          style={{ ...buttonStyle, background: "#dc2626" }}
        >
          Delete Project
        </button>
      </div>
    ));
  }

  // TASK LIST

  function taskList() {
    return tasks.map((task) => (
      <div
        key={task.id}
        style={{
          padding: "16px 0",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <h3>{task.title}</h3>
        <p>Assigned to: {task.assignedTo}</p>
        <p>Status: <strong>{task.status}</strong></p>

        {task.status !== "Completed" && (
          <button
            onClick={() => completeTask(task.id)}
            style={{
              ...buttonStyle,
              background: "#16a34a",
              marginRight: "10px",
            }}
          >
            Mark Completed
          </button>
        )}

        <button
          onClick={() => deleteTask(task.id)}
          style={{ ...buttonStyle, background: "#dc2626" }}
        >
          Delete
        </button>
      </div>
    ));
  }

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: darkMode ? "#0f172a" : "#f1f5f9",
        color: darkMode ? "white" : "#1e293b",
        fontFamily: "Arial",
      }}
    >

      {/* SIDEBAR */}

      <aside
        style={{
          width: "220px",
          background: "#172554",
          color: "white",
          padding: "25px 15px",
          flexShrink: 0,
        }}
      >
        <h2>⚙ FermenterFlow</h2>

        <p style={{ color: "#93c5fd", fontSize: "11px" }}>
          MANUFACTURING MANAGEMENT
        </p>

        <div style={{ marginTop: "40px" }}>
          {[
            "Dashboard",
            "Projects",
            "Production",
            "Tasks",
            "Reports",
            "Settings",
          ].map((item) => (
            <button
              key={item}
              onClick={() => setActive(item)}
              style={{
                display: "block",
                width: "100%",
                padding: "13px",
                marginBottom: "10px",
                border: "none",
                borderRadius: "8px",
                textAlign: "left",
                cursor: "pointer",
                color: "white",
                background:
                  active === item ? "#2563eb" : "transparent",
                fontSize: "15px",
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main style={{ flex: 1, padding: "30px", minWidth: 0 }}>

        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            marginBottom: "30px",
          }}
        >
          <div>
            <h1 style={{ fontSize: "28px", margin: 0 }}>
              {active}
            </h1>

            <p style={{ color: darkMode ? "#cbd5e1" : "#64748b" }}>
              Manufacturing Project Management System
            </p>
          </div>

          <div
            style={{
              background: "#dbeafe",
              color: "#1e40af",
              padding: "12px 18px",
              borderRadius: "10px",
            }}
          >
            👤 Project Manager
          </div>
        </header>

        {error && (
          <div
            style={{
              background: "#fee2e2",
              color: "#991b1b",
              padding: "14px",
              borderRadius: "8px",
              marginBottom: "20px",
            }}
          >
            {error}
          </div>
        )}

        {loading && active !== "Settings" && active !== "Tasks" && (
          <p style={{ color: darkMode ? "white" : "#1e293b" }}>
            Loading projects...
          </p>
        )}

        {/* DASHBOARD */}

        {active === "Dashboard" && !loading && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: "18px",
              }}
            >
              {[
                ["Total Projects", projects.length, "#2563eb"],
                ["Active Projects", activeProjects, "#0891b2"],
                ["Completed", completedProjects, "#16a34a"],
                ["Delayed", delayedProjects, "#dc2626"],
              ].map((item) => {
  const title = String(item[0]);
  const number = Number(item[1]);
  const color = String(item[2]);

  return (
    <div
      key={title}
      style={{
        ...cardStyle,
        borderLeft: `5px solid ${color}`,
      }}
    >
      <p style={{ color: "#64748b" }}>{title}</p>
      <h2 style={{ fontSize: "30px", color: color }}>{number}</h2>
    </div>
  );
})}
                
                  
                  
            </div>

            <section style={cardStyle}>
              <h2>Project Overview</h2>
              <p>Monitor manufacturing project progress.</p>

              {projects.slice(0, 3).map((p) => (
                <p key={p.id}>
                  {p.name} — {p.progress}% completed
                </p>
              ))}

              <button
                onClick={() => setActive("Projects")}
                style={buttonStyle}
              >
                View All Projects
              </button>
            </section>

            <section style={cardStyle}>
              <h2>Recent Tasks</h2>
              <p>{tasks.length} tasks created</p>
              <p>{completedTasks} tasks completed</p>

              <button
                onClick={() => setActive("Tasks")}
                style={buttonStyle}
              >
                Manage Tasks
              </button>
            </section>

            <section
              style={{
                ...cardStyle,
                background: "#fff7ed",
                border: "1px solid #fed7aa",
              }}
            >
              <h3 style={{ color: "#c2410c" }}>⚠ Project Alerts</h3>

              {projects.filter((p) => p.status === "Delayed").map((p) => (
                <p key={p.id} style={{ color: "#9a3412" }}>
                  {p.name} requires attention.
                </p>
              ))}

              {delayedProjects === 0 && (
                <p>No delayed projects currently.</p>
              )}
            </section>
          </>
        )}

        {/* PROJECTS */}

        {active === "Projects" && !loading && (
          <section style={cardStyle}>
            <h2>Project Management</h2>
            <p>Manage customised fermenter manufacturing projects.</p>

            <button
              onClick={() => setShowForm(!showForm)}
              style={buttonStyle}
            >
              + Add New Project
            </button>

            {showForm && (
              <form
                onSubmit={addProject}
                style={{
                  background: "#f1f5f9",
                  padding: "20px",
                  borderRadius: "10px",
                  marginTop: "20px",
                }}
              >
                <h3>Add Manufacturing Project</h3>

                <label>Project Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter project name"
                  style={inputStyle}
                />

                <label>Client Name</label>
                <input
                  required
                  value={form.client}
                  onChange={(e) =>
                    setForm({ ...form, client: e.target.value })
                  }
                  placeholder="Enter client name"
                  style={inputStyle}
                />

                <label>Project Deadline</label>
                <input
                  required
                  type="date"
                  value={form.deadline}
                  onChange={(e) =>
                    setForm({ ...form, deadline: e.target.value })
                  }
                  style={inputStyle}
                />

                <button type="submit" style={buttonStyle}>
                  Save Project
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={{
                    ...buttonStyle,
                    background: "#64748b",
                    marginLeft: "10px",
                  }}
                >
                  Cancel
                </button>
              </form>
            )}

            <input
              placeholder="Search projects or clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={inputStyle}
            />

            {projectList()}

            {filteredProjects.length === 0 && (
              <p>No projects found.</p>
            )}
          </section>
        )}

        {/* PRODUCTION */}

        {active === "Production" && !loading && (
          <section style={cardStyle}>
            <h2>Production Tracking</h2>
            <p>Monitor manufacturing progress and production status.</p>

            {projects.map((p) => (
              <div
                key={p.id}
                style={{
                  padding: "20px 0",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <h3>{p.name}</h3>
                <p>Client: {p.client}</p>
                <p>Production Status: <strong>{p.status}</strong></p>
                <p>Manufacturing Progress: {p.progress}%</p>

                <div
                  style={{
                    background: "#e2e8f0",
                    height: "12px",
                    borderRadius: "10px",
                  }}
                >
                  <div
                    style={{
                      width: `${p.progress}%`,
                      height: "12px",
                      background: "#0891b2",
                      borderRadius: "10px",
                    }}
                  />
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={p.progress}
                  onChange={(e) =>
                    updateProgress(p.id, Number(e.target.value))
                  }
                  style={{ width: "100%", marginTop: "12px" }}
                />
              </div>
            ))}
          </section>
        )}

        {/* TASKS */}

        {active === "Tasks" && (
          <section style={cardStyle}>
            <h2>Task Management</h2>
            <p>Assign and monitor manufacturing activities.</p>

            <button
              onClick={() => setShowTaskForm(!showTaskForm)}
              style={buttonStyle}
            >
              + Add New Task
            </button>

            {showTaskForm && (
              <form
                onSubmit={addTask}
                style={{
                  background: "#f1f5f9",
                  padding: "20px",
                  borderRadius: "10px",
                  marginTop: "20px",
                }}
              >
                <h3>Add Manufacturing Task</h3>

                <input
                  required
                  placeholder="Enter task name"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  style={inputStyle}
                />

                <input
                  required
                  placeholder="Assign to team"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  style={inputStyle}
                />

                <button type="submit" style={buttonStyle}>
                  Save Task
                </button>
              </form>
            )}

            {taskList()}

            {tasks.length === 0 && <p>No tasks available.</p>}
          </section>
        )}

        {/* REPORTS */}

        {active === "Reports" && (
          <section style={cardStyle}>
            <h2>Manufacturing Reports</h2>
            <p>Summary of current project and task activities.</p>

            <h3>Project Summary</h3>
            <p>Total Projects: {projects.length}</p>
            <p>Active Projects: {activeProjects}</p>
            <p>Completed Projects: {completedProjects}</p>
            <p>Delayed Projects: {delayedProjects}</p>

            <hr style={{ margin: "20px 0" }} />

            <h3>Task Summary</h3>
            <p>Total Tasks: {tasks.length}</p>
            <p>Completed Tasks: {completedTasks}</p>
            <p>Pending Tasks: {tasks.length - completedTasks}</p>

            <hr style={{ margin: "20px 0" }} />

            <h3>Overall Project Progress</h3>
            <p>
              {projects.length > 0
                ? Math.round(
                    projects.reduce((sum, p) => sum + p.progress, 0) /
                    projects.length
                  )
                : 0}% average completion
            </p>
          </section>
        )}

        {/* SETTINGS */}

        {active === "Settings" && (
          <>
            <section style={cardStyle}>
              <h2>Profile Settings</h2>
              <p>Manage your FermenterFlow account information.</p>

              <div
                style={{
                  background: "#eff6ff",
                  padding: "20px",
                  borderRadius: "10px",
                }}
              >
                <h3>👤 Project Manager</h3>
                <p>Role: Manufacturing Project Manager</p>
                <p>Application: FermenterFlow</p>
                <p>Account Type: Administrator</p>
              </div>
            </section>

            <section style={cardStyle}>
              <h2>Application Preferences</h2>
              <p>Manage application display and notifications.</p>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px 0",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <div>
                  <strong>Notifications</strong>
                  <p style={{ color: "#64748b" }}>
                    Receive project and task alerts.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px 0",
                }}
              >
                <div>
                  <strong>Dark Mode</strong>
                  <p style={{ color: "#64748b" }}>
                    Change application appearance.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={(e) => setDarkMode(e.target.checked)}
                />
              </div>
            </section>

            <section style={cardStyle}>
              <h2>System Information</h2>
              <p>Application: FermenterFlow</p>
              <p>Type: Manufacturing Management System</p>
              <p>Version: 1.0</p>
              <p>Technology: Next.js, React and TypeScript</p>
            </section>
          </>
        )}

      </main>
    </div>
  );
}