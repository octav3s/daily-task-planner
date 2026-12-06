
package com.taskplanner.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.taskplanner.backend.model.Task;
import com.taskplanner.backend.repository.TaskRepository;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    // Get all tasks for a specific user
    public List<Task> getAllTasksForUser(String userEmail) {
        return taskRepository.findByUserEmailIgnoreCaseOrderByIdAsc(userEmail);
    }

    // Get task by ID for a specific user
    public Task getTaskByIdForUser(Long id, String userEmail) {
        return taskRepository.findByIdAndUserEmailIgnoreCase(id, userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
    }

    // Add task for a specific user
    public Task addTaskForUser(Task task, String userEmail) {
        if (task.getTitle() == null || task.getTitle().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Task title is required");
        }
        task.setId(null);
        task.setTitle(task.getTitle().trim());
        task.setDescription(task.getDescription() == null ? "" : task.getDescription().trim());
        if (task.getPriority() == null || task.getPriority().isBlank()) {
            task.setPriority("P2");
        }
        task.setUserEmail(userEmail);
        return taskRepository.save(task);
    }

    // Update task for a specific user
    public Task updateTaskForUser(Long id, Task updatedTask, String userEmail) {
        Task existingTask = getTaskByIdForUser(id, userEmail);

        if (updatedTask.getTitle() == null || updatedTask.getTitle().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Task title is required");
        }

        existingTask.setTitle(updatedTask.getTitle().trim());
        existingTask.setDescription(updatedTask.getDescription() == null ? "" : updatedTask.getDescription().trim());
        existingTask.setPriority(
                updatedTask.getPriority() == null || updatedTask.getPriority().isBlank()
                        ? "P2"
                        : updatedTask.getPriority());
        existingTask.setCompleted(updatedTask.isCompleted());
        existingTask.setDueDate(updatedTask.getDueDate());

        return taskRepository.save(existingTask);
    }

    // Delete task for a specific user
    public void deleteTaskForUser(Long id, String userEmail) {
        Task existingTask = getTaskByIdForUser(id, userEmail);
        taskRepository.delete(existingTask);
    }
}
