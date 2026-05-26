package com.safeguard.controller;

import com.safeguard.dto.*;
import com.safeguard.model.User;
import com.safeguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @PatchMapping("/profile")
    public ResponseEntity<AuthResponse.UserDto> updateProfile(
            @RequestBody ProfileUpdateRequest req,
            @AuthenticationPrincipal UserDetails ud) {
        User user = userRepository.findByEmail(ud.getUsername()).orElseThrow();
        if (req.getName() != null) user.setName(req.getName());
        if (req.getPhone() != null) user.setPhone(req.getPhone());
        user = userRepository.save(user);
        return ResponseEntity.ok(new AuthResponse.UserDto(
                user.getId(), user.getName(), user.getEmail(),
                user.getPhone(), user.getRole().name(), user.getCreatedAt().toString()
        ));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<AuthResponse.UserDto> listUsers() {
        return userRepository.findAll().stream()
                .map(u -> new AuthResponse.UserDto(
                        u.getId(), u.getName(), u.getEmail(),
                        u.getPhone(), u.getRole().name(), u.getCreatedAt().toString()))
                .toList();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public AuthResponse.UserDto getUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return new AuthResponse.UserDto(
                user.getId(), user.getName(), user.getEmail(),
                user.getPhone(), user.getRole().name(), user.getCreatedAt().toString()
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
