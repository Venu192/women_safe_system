package com.safeguard.controller;

import com.safeguard.model.*;
import com.safeguard.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/locations")
@RequiredArgsConstructor
public class LocationController {

    private final LocationRepository locationRepository;
    private final UserRepository userRepository;

    @PostMapping
    public Location update(@RequestBody Map<String, Double> body,
                           @AuthenticationPrincipal UserDetails ud) {
        User user = userRepository.findByEmail(ud.getUsername()).orElseThrow();
        Location location = locationRepository.findByUserId(user.getId())
                .orElse(Location.builder().user(user).build());
        location.setLatitude(body.get("latitude"));
        location.setLongitude(body.get("longitude"));
        location.setUpdatedAt(LocalDateTime.now());
        return locationRepository.save(location);
    }

    @GetMapping("/current")
    public Location current(@AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return locationRepository.findByUserId(userId).orElse(null);
    }
}
