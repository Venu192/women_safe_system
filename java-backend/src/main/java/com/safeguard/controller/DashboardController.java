package com.safeguard.controller;

import com.safeguard.dto.DashboardSummary;
import com.safeguard.model.*;
import com.safeguard.repository.*;
import com.safeguard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final UserRepository userRepository;
    private final AlertRepository alertRepository;

    @GetMapping("/summary")
    public DashboardSummary summary(@AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return dashboardService.getUserSummary(userId);
    }

    @GetMapping("/recent-alerts")
    public List<Alert> recentAlerts(@AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return alertRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().limit(5).toList();
    }

    @GetMapping("/admin-stats")
    public Map<String, Object> adminStats() {
        return dashboardService.getAdminStats();
    }
}
