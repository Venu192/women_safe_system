package com.safeguard.service;

import com.safeguard.dto.DashboardSummary;
import com.safeguard.model.*;
import com.safeguard.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ContactRepository contactRepository;
    private final AlertRepository alertRepository;
    private final ReportRepository reportRepository;
    private final UserRepository userRepository;

    public DashboardSummary getUserSummary(Long userId) {
        long totalContacts = contactRepository.countByUserId(userId);
        long activeAlerts = alertRepository.countByUserIdAndStatus(userId, Alert.Status.active);
        long resolvedAlerts = alertRepository.countByUserIdAndStatus(userId, Alert.Status.resolved);
        long totalAlerts = activeAlerts + resolvedAlerts;
        long totalReports = reportRepository.countByUserId(userId);
        int safetyScore = (int) Math.max(0, Math.min(100, 100 - activeAlerts * 20));
        return new DashboardSummary(totalContacts, totalAlerts, activeAlerts, totalReports, safetyScore);
    }

    public Map<String, Object> getAdminStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalAlerts", alertRepository.count());
        stats.put("activeAlerts", alertRepository.countByStatus(Alert.Status.active));
        stats.put("totalReports", reportRepository.count());
        stats.put("pendingReports", reportRepository.countByStatus(Report.Status.pending));
        stats.put("verifiedReports", reportRepository.countByStatus(Report.Status.verified));

        // Build last 7 days alert counts
        List<Alert> allAlerts = alertRepository.findAllByOrderByCreatedAtDesc();
        Map<String, Integer> dayCounts = new LinkedHashMap<>();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        for (int i = 6; i >= 0; i--) {
            dayCounts.put(LocalDate.now().minusDays(i).format(fmt), 0);
        }
        for (Alert alert : allAlerts) {
            String key = alert.getCreatedAt().toLocalDate().format(fmt);
            if (dayCounts.containsKey(key)) {
                dayCounts.put(key, dayCounts.get(key) + 1);
            }
        }
        List<Map<String, Object>> alertsByDay = new ArrayList<>();
        dayCounts.forEach((date, cnt) -> {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("date", date);
            entry.put("count", cnt);
            alertsByDay.add(entry);
        });
        stats.put("alertsByDay", alertsByDay);
        return stats;
    }
}
