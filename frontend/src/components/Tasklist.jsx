
import { Plus, Pencil, Trash2 } from "lucide-react";

function TaskList({
  tasks,
  title = "Today's Tasks",
  isLoading = false,
  onToggle,
  onOpenForm,
  onEditTask,
  onDeleteTask
}) {
  return (
    <div className="content-card task-card">

      <div className="card-header">
        <h2>{title}</h2>

        <button
          type="button"
          className="add-btn"
          onClick={onOpenForm}
        >
          <Plus size={18} />
          Add Task
        </button>
      </div>

      <div className="task-list">
        {isLoading ? (
          <p className="empty-message">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="empty-message">
            No tasks yet. Click Add Task to get started!
          </p>
        ) : (
          tasks.map(task => {
            const priority = task.priority || "P2";

            return (
              <div className="task-item" key={task.id}>

                <input
                  type="checkbox"
                  checked={Boolean(task.completed)}
                  onChange={() => onToggle(task.id)}
                />

                <div className="task-details">
                  <span className={task.completed ? "completed" : ""}>
                    {task.title}
                  </span>

                  {task.dueDate && (
                    <small>{task.dueDate}</small>
                  )}
                </div>

                <span className={`priority ${priority.toLowerCase()}`}>
                  {priority}
                </span>

                <div className="task-actions">
                  <button
                    type="button"
                    className="edit-task-btn"
                    title="Edit Task"
                    aria-label="Edit Task"
                    onClick={() => onEditTask?.(task)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    className="delete-task-btn"
                    title="Delete Task"
                    aria-label="Delete Task"
                    onClick={() => onDeleteTask?.(task.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default TaskList;
