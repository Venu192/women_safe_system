package com.safeguard.repository;

import com.safeguard.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findAllByOrderByCreatedAtDesc();
    List<Report> findByStatusOrderByCreatedAtDesc(Report.Status status);
    long countByStatus(Report.Status status);
    long countByUserId(Long userId);
}
