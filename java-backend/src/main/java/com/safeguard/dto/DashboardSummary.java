package com.safeguard.dto;

import lombok.*;

@Data
@AllArgsConstructor
public class DashboardSummary {
    private long totalContacts;
    private long totalAlerts;
    private long activeAlerts;
    private long totalReports;
    private int safetyScore;
}
