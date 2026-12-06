
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";
import {
  createTask,
  deleteTaskById,
  fetchTasks,
  updateTaskById
} from "../api/taskApi";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/Statcard";
import TaskList from "../components/Tasklist";
import ProjectList from "../components/Projectlist";
import ProgressCard from "../components/Progresscard";
import TaskForm from "../components/Taskform";

import {
  ClipboardCheck,
  CheckCircle,
  Clock
} from "lucide-react";

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildInitialNotifications(loadedTasks) {
  const today = getTodayString();
  const generated = [];

  loadedTasks.forEach((task) => {
    if (!task.completed && task.dueDate && task.dueDate < today) {
      generated.push({
        id: `overdue-${task.id}`,
        title: "Overdue task",
        message: `"${task.title}" was due on ${task.dueDate}.`,
        type: "danger",
        time: "Reminder",
        read: false
      });
    } else if (!task.completed && task.priority === "P1") {
      generated.push({
        id: `priority-${task.id}`,
        title: "High priority task pending",
        message: `"${task.title}" (P1) is still pending.`,
        type: "warning",
        time: "Reminder",
        read: false
      });
    }
  });

  if (generated.length === 0 && loadedTasks.length > 0) {
    generated.push({
      id: "summary-sync",
      title: "Tasks synced",
      message: `Loaded ${loadedTasks.length} task${loadedTasks.length === 1 ? "" : "s"} from PostgreSQL.`,
      type: "success",
      time: "Just now",
      read: true
    });
  }

  return generated.slice(0, 10);
}

function Dashboard({ section = "dashboard" }) {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [apiError, setApiError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const loadTasks = useCallback(async (includeInitialNotifications = false) => {
    try {
      setIsLoadingTasks(true);
      setApiError("");
      const data = await fetchTasks();
      setTasks(data);
      if (includeInitialNotifications) {
        setNotifications(buildInitialNotifications(data));
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        logout();
        return;
      }
      setApiError(
        err?.response?.data?.message ||
          "Unable to connect to the backend server (http://localhost:8080)."
      );
    } finally {
      setIsLoadingTasks(false);
    }
  }, [logout]);

  useEffect(() => {
    loadTasks(true);
  }, [loadTasks]);

  const pushNotification = ({ title, message, type = "info" }) => {
    const newNotification = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      message,
      type,
      time: "Just now",
      read: false
    };

    setNotifications(previous => [newNotification, ...previous].slice(0, 20));
  };

  const markNotificationAsRead = (id) => {
    setNotifications(previous =>
      previous.map(item =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(previous =>
      previous.map(item => ({ ...item, read: true }))
    );
  };

  const dismissNotification = (id) => {
    setNotifications(previous =>
      previous.filter(item => item.id !== id)
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const openAddForm = () => {
    setEditingTask(null);
    setShowForm(true);
  };

  const openEditForm = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const addTask = async (newTask) => {
    try {
      const savedTask = await createTask(newTask);
      setTasks(previousTasks => [...previousTasks, savedTask]);
      setApiError("");
      pushNotification({
        title: "Task added",
        message: `"${savedTask.title}" (${savedTask.priority}) was saved to PostgreSQL.`,
        type: "info"
      });
      closeForm();
    } catch (err) {
      if (err?.response?.status === 401) {
        logout();
        return;
      }
      throw err;
    }
  };

  const updateTask = async (updatedTask) => {
    try {
      const savedTask = await updateTaskById(updatedTask.id, updatedTask);
      setTasks(previousTasks =>
        previousTasks.map(task =>
          task.id === savedTask.id ? savedTask : task
        )
      );
      setApiError("");
      pushNotification({
        title: "Task updated",
        message: `"${savedTask.title}" was updated.`,
        type: "info"
      });
      closeForm();
    } catch (err) {
      if (err?.response?.status === 401) {
        logout();
        return;
      }
      throw err;
    }
  };

  const deleteTask = async (id) => {
    const targetTask = tasks.find(task => task.id === id);
    try {
      await deleteTaskById(id);
      setTasks(previousTasks =>
        previousTasks.filter(task => task.id !== id)
      );
      setApiError("");
      if (targetTask) {
        pushNotification({
          title: "Task deleted",
          message: `"${targetTask.title}" was removed.`,
          type: "danger"
        });
      }
      if (editingTask?.id === id) {
        closeForm();
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        logout();
        return;
      }
      setApiError(
        err?.response?.data?.message || "Failed to delete task from the server."
      );
    }
  };

  const toggleTask = async (id) => {
    const targetTask = tasks.find(task => task.id === id);
    if (!targetTask) {
      return;
    }

    const nextCompleted = !targetTask.completed;
    try {
      const savedTask = await updateTaskById(id, {
        ...targetTask,
        completed: nextCompleted
      });
      setTasks(previousTasks =>
        previousTasks.map(task =>
          task.id === id ? savedTask : task
        )
      );
      setApiError("");
      pushNotification({
        title: nextCompleted ? "Task completed" : "Task reopened",
        message: `"${savedTask.title}" marked as ${nextCompleted ? "completed" : "pending"}.`,
        type: nextCompleted ? "success" : "warning"
      });
    } catch (err) {
      if (err?.response?.status === 401) {
        logout();
        return;
      }
      setApiError(
        err?.response?.data?.message || "Failed to update task status."
      );
    }
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const today = getTodayString();

  const filteredTasks = (() => {
    switch (section) {
      case "today":
        return tasks.filter(task => !task.dueDate || task.dueDate === today);
      case "upcoming":
        return tasks.filter(task => task.dueDate && task.dueDate > today);
      case "overdue":
        return tasks.filter(task => task.dueDate && task.dueDate < today && !task.completed);
      case "calendar":
        return tasks.filter(task => Boolean(task.dueDate));
      default:
        return tasks;
    }
  })();

  const sectionMeta = {
    dashboard: {
      navTitle: "Good Evening!",
      navSubtitle: "Here's your task overview.",
      listTitle: "Today's Tasks"
    },
    today: {
      navTitle: "Today's Focus",
      navSubtitle: "Tasks scheduled for today or without a due date.",
      listTitle: "Today's Tasks"
    },
    upcoming: {
      navTitle: "Upcoming Tasks",
      navSubtitle: "Tasks scheduled for future dates.",
      listTitle: "Upcoming Schedule"
    },
    overdue: {
      navTitle: "Overdue Tasks",
      navSubtitle: "Pending tasks past their due date.",
      listTitle: "Overdue Items"
    },
    projects: {
      navTitle: "Projects",
      navSubtitle: "Track your active project workspaces.",
      listTitle: "Project Tasks"
    },
    calendar: {
      navTitle: "Calendar",
      navSubtitle: "Tasks with scheduled due dates.",
      listTitle: "Scheduled Tasks"
    },
    profile: {
      navTitle: "Profile",
      navSubtitle: "Manage your account and productivity summary.",
      listTitle: "Today's Tasks"
    }
  }[section] || {
    navTitle: "Good Evening!",
    navSubtitle: "Here's your task overview.",
    listTitle: "Today's Tasks"
  };

  return (
    <div className="dashboard-container">
      <Sidebar />

      <div className="main-content">
        <Navbar
          title={sectionMeta.navTitle}
          subtitle={sectionMeta.navSubtitle}
          notifications={notifications}
          onMarkAsRead={markNotificationAsRead}
          onMarkAllAsRead={markAllNotificationsAsRead}
          onDismissNotification={dismissNotification}
          onClearAllNotifications={clearAllNotifications}
        />

        {apiError && (
          <div className="api-error-banner" role="alert">
            <span>{apiError}</span>
            <button type="button" onClick={() => loadTasks(false)}>
              Retry
            </button>
          </div>
        )}

        {section === "profile" ? (
          <div className="content-card profile-card">
            <div className="profile-card-header">
              <div className="profile-card-avatar">
                {(user?.name || "U").slice(0, 2).toUpperCase()}
              </div>
              <div className="profile-card-details">
                <h3>{user?.name || "User"}</h3>
                <p>{user?.email || "user123@mail.com"}</p>
              </div>
            </div>

            <div className="profile-stats-row">
              <div className="profile-stat-box">
                <span>Total Tasks</span>
                <strong>{totalTasks}</strong>
              </div>
              <div className="profile-stat-box">
                <span>Completed</span>
                <strong>{completedTasks}</strong>
              </div>
              <div className="profile-stat-box">
                <span>Pending</span>
                <strong>{pendingTasks}</strong>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="stats-container">
              <StatCard
                title="Total Tasks"
                count={totalTasks}
                icon={<ClipboardCheck size={25} />}
                color="purple"
              />

              <StatCard
                title="Completed"
                count={completedTasks}
                icon={<CheckCircle size={25} />}
                color="green"
              />

              <StatCard
                title="Pending"
                count={pendingTasks}
                icon={<Clock size={25} />}
                color="yellow"
              />
            </div>

            <div className="dashboard-grid">
              {section === "projects" ? (
                <ProjectList />
              ) : (
                <TaskList
                  tasks={filteredTasks}
                  title={sectionMeta.listTitle}
                  isLoading={isLoadingTasks}
                  onToggle={toggleTask}
                  onOpenForm={openAddForm}
                  onEditTask={openEditForm}
                  onDeleteTask={deleteTask}
                />
              )}

              <div className="right-section">
                {section !== "projects" && <ProjectList />}

                <ProgressCard
                  completed={completedTasks}
                  total={totalTasks}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {showForm && (
        <TaskForm
          key={editingTask ? editingTask.id : "new"}
          editingTask={editingTask}
          onAddTask={addTask}
          onUpdateTask={updateTask}
          onClose={closeForm}
        />
      )}
    </div>
  );
}

export default Dashboard;
