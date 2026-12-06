
package com.taskplanner.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.taskplanner.backend.model.Task;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByUserEmailIgnoreCaseOrderByIdAsc(String userEmail);

    Optional<Task> findByIdAndUserEmailIgnoreCase(Long id, String userEmail);
}
