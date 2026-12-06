
package com.taskplanner.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.taskplanner.backend.model.Task;
import com.taskplanner.backend.service.AuthService;
import com.taskplanner.backend.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class TaskController {

    private final TaskService taskService;
    private final AuthService authService;

    public TaskController(TaskService taskService, AuthService authService) {
        this.taskService = taskService;
        this.authService = authService;
    }

    // GET: Get all tasks for the authenticated user
    @GetMapping
    public List<Task> getAllTasks(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String userEmail = authService.resolveUserEmail(authHeader);
        return taskService.getAllTasksForUser(userEmail);
    }

    // GET: Get task by ID for the authenticated user
    @GetMapping("/{id}")
    public Task getTaskById(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String userEmail = authService.resolveUserEmail(authHeader);
        return taskService.getTaskByIdForUser(id, userEmail);
    }

    // POST: Add a new task for the authenticated user
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task addTask(
            @RequestBody Task task,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String userEmail = authService.resolveUserEmail(authHeader);
        return taskService.addTaskForUser(task, userEmail);
    }

    // PUT: Update an existing task for the authenticated user
    @PutMapping("/{id}")
    public Task updateTask(
            @PathVariable Long id,
            @RequestBody Task task,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String userEmail = authService.resolveUserEmail(authHeader);
        return taskService.updateTaskForUser(id, task, userEmail);
    }

    // DELETE: Delete a task for the authenticated user
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTask(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String userEmail = authService.resolveUserEmail(authHeader);
        taskService.deleteTaskForUser(id, userEmail);
    }
}
