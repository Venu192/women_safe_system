package com.safeguard.controller;

import com.safeguard.dto.AlertRequest;
import com.safeguard.model.*;
import com.safeguard.repository.UserRepository;
import com.safeguard.service.AlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertService alertService;
    private final UserRepository userRepository;

    private User getUser(UserDetails ud) {
        return userRepository.findByEmail(ud.getUsername()).orElseThrow();
    }

    @GetMapping
    public List<Alert> list(@AuthenticationPrincipal UserDetails ud) {
        User user = getUser(ud);
        return user.getRole() == User.Role.admin
                ? alertService.listAll()
                : alertService.listForUser(user.getId());
    }

    @PostMapping
    public ResponseEntity<Alert> trigger(@RequestBody AlertRequest req,
                                         @AuthenticationPrincipal UserDetails ud) {
        User user = getUser(ud);
        Alert alert = alertService.trigger(req, user.getId());
        // Send WhatsApp to all contacts asynchronously
        new Thread(() -> alertService.sendWhatsAppNotifications(
                alert.getId(), user.getId(), req.getLatitude(), req.getLongitude()
        )).start();
        return ResponseEntity.status(HttpStatus.CREATED).body(alert);
    }

    @GetMapping("/{id}")
    public Alert get(@PathVariable Long id) {
        return alertService.listAll().stream()
                .filter(a -> a.getId().equals(id))
                .findFirst()
                .orElseThrow();
    }

    @PatchMapping("/{id}/resolve")
    public Alert resolve(@PathVariable Long id) {
        return alertService.resolve(id);
    }

    @PostMapping("/{id}/notify-whatsapp")
    public ResponseEntity<Map<String, Object>> notifyWhatsApp(
            @PathVariable Long id,
            @RequestBody Map<String, Double> body,
            @AuthenticationPrincipal UserDetails ud) {
        User user = getUser(ud);
        alertService.sendWhatsAppNotifications(
                id, user.getId(),
                body.get("latitude"),
                body.get("longitude")
        );
        return ResponseEntity.ok(Map.of("status", "notifications sent"));
    }
}
