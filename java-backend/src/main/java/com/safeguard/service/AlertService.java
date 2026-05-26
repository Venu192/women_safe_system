package com.safeguard.service;

import com.safeguard.dto.AlertRequest;
import com.safeguard.model.*;
import com.safeguard.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertRepository alertRepository;
    private final UserRepository userRepository;
    private final ContactRepository contactRepository;

    @Value("${twilio.account-sid:}")
    private String accountSid;

    @Value("${twilio.auth-token:}")
    private String authToken;

    @Value("${twilio.whatsapp-from:+14155238886}")
    private String whatsappFrom;

    public Alert trigger(AlertRequest req, Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        Alert alert = Alert.builder()
                .user(user)
                .status(Alert.Status.active)
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .message(req.getMessage() != null ? req.getMessage() : "EMERGENCY: SOS panic button activated.")
                .build();
        return alertRepository.save(alert);
    }

    public void sendWhatsAppNotifications(Long alertId, Long userId, Double lat, Double lng) {
        if (accountSid == null || accountSid.isEmpty()) return;

        User user = userRepository.findById(userId).orElseThrow();
        List<Contact> contacts = contactRepository.findByUserId(userId);

        String locationLine = (lat != null && lng != null)
                ? "\n📍 Live Location: https://maps.google.com/?q=" + lat + "," + lng
                : "\n📍 Location: Not available";

        String body = "🚨 *EMERGENCY SOS ALERT* 🚨\n\n"
                + "*" + user.getName() + "* is in DANGER and needs immediate help!\n\n"
                + "She pressed the SOS panic button on SafeGuard.\n"
                + locationLine + "\n\n"
                + "⚠️ Please call her immediately or contact emergency services (100/112).\n\n"
                + "— SafeGuard Emergency System";

        try {
            com.twilio.Twilio.init(accountSid, authToken);
            for (Contact contact : contacts) {
                String phone = contact.getPhone().replaceAll("[\\s\\-().+]", "");
                com.twilio.rest.api.v2010.account.Message.creator(
                        new com.twilio.type.PhoneNumber("whatsapp:+" + phone),
                        new com.twilio.type.PhoneNumber("whatsapp:" + whatsappFrom),
                        body
                ).create();
            }
        } catch (Exception e) {
            // Log but don't fail the request
            System.err.println("WhatsApp notification failed: " + e.getMessage());
        }
    }

    public List<Alert> listForUser(Long userId) {
        return alertRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Alert> listAll() {
        return alertRepository.findAllByOrderByCreatedAtDesc();
    }

    public Alert resolve(Long alertId) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Alert not found"));
        alert.setStatus(Alert.Status.resolved);
        alert.setResolvedAt(LocalDateTime.now());
        return alertRepository.save(alert);
    }
}
