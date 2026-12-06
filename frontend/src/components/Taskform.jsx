
import { useState } from "react";
import { X } from "lucide-react";

function TaskForm({ editingTask, onAddTask, onUpdateTask, onClose }) {
  const isEditing = Boolean(editingTask);

  const [formData, setFormData] = useState({
    title: editingTask?.title || "",
    description: editingTask?.description || "",
    priority: editingTask?.priority || "P2",
    dueDate: editingTask?.dueDate || ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(previousData => ({
      ...previousData,
      [name]: value
    }));
    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Task title is required");
      return;
    }

    const taskData = {
      ...(isEditing ? { id: editingTask.id } : {}),
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      dueDate: formData.dueDate || "",
      completed: isEditing ? Boolean(editingTask.completed) : false
    };

    try {
      setIsSubmitting(true);
      setError("");
      if (isEditing) {
        await onUpdateTask?.(taskData);
      } else {
        await onAddTask?.(taskData);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save task. Please check the backend server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="task-form-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card-header">
          <h2>{isEditing ? "Edit Task" : "Add New Task"}</h2>

          <button
            type="button"
            className="close-btn"
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Task Title</label>
            <input
              type="text"
              name="title"
              placeholder="Enter task title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Enter task description"
              rows="3"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Due Date</label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="P1">P1 - High</option>
              <option value="P2">P2 - Medium</option>
              <option value="P3">P3 - Low</option>
            </select>
          </div>

          {error && <p className="error-message">{error}</p>}

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button type="submit" className="auth-button" disabled={isSubmitting}>
              {isSubmitting
                ? (isEditing ? "Updating..." : "Saving...")
                : (isEditing ? "Update Task" : "Save Task")}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default TaskForm;
