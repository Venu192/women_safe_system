package com.safeguard.controller;

import com.safeguard.dto.ReportRequest;
import com.safeguard.model.*;
import com.safeguard.repository.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;

    @GetMapping
    public List<Report> list(@RequestParam Optional<String> status) {
        return status
                .map(s -> reportRepository.findByStatusOrderByCreatedAtDesc(Report.Status.valueOf(s)))
                .orElseGet(reportRepository::findAllByOrderByCreatedAtDesc);
    }

    @PostMapping
    public ResponseEntity<Report> create(@Valid @RequestBody ReportRequest req,
                                         @AuthenticationPrincipal UserDetails ud) {
        User user = userRepository.findByEmail(ud.getUsername()).orElseThrow();
        Report report = Report.builder()
                .user(user)
                .title(req.getTitle())
                .description(req.getDescription())
                .incidentType(Report.IncidentType.valueOf(req.getIncidentType()))
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .address(req.getAddress())
                .status(Report.Status.pending)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(reportRepository.save(report));
    }

    @GetMapping("/{id}")
    public Report get(@PathVariable Long id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found"));
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public Report verify(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found"));
        report.setStatus(Report.Status.valueOf(body.get("status")));
        return reportRepository.save(report);
    }
}
