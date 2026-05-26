package com.safeguard.repository;

import com.safeguard.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Alert> findAllByOrderByCreatedAtDesc();
    long countByUserIdAndStatus(Long userId, Alert.Status status);
    long countByStatus(Alert.Status status);
}
