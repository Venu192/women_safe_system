package com.safeguard.controller;

import com.safeguard.dto.ContactRequest;
import com.safeguard.model.*;
import com.safeguard.repository.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/contacts")
@RequiredArgsConstructor
public class ContactController {

    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    private User getUser(UserDetails ud) {
        return userRepository.findByEmail(ud.getUsername()).orElseThrow();
    }

    @GetMapping
    public List<Contact> list(@AuthenticationPrincipal UserDetails ud) {
        return contactRepository.findByUserId(getUser(ud).getId());
    }

    @PostMapping
    public ResponseEntity<Contact> create(@Valid @RequestBody ContactRequest req,
                                          @AuthenticationPrincipal UserDetails ud) {
        Contact contact = Contact.builder()
                .user(getUser(ud))
                .name(req.getName())
                .phone(req.getPhone())
                .relationship(req.getRelationship())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(contactRepository.save(contact));
    }

    @PatchMapping("/{id}")
    public Contact update(@PathVariable Long id,
                          @RequestBody ContactRequest req,
                          @AuthenticationPrincipal UserDetails ud) {
        Contact contact = contactRepository.findById(id)
                .filter(c -> c.getUser().getId().equals(getUser(ud).getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Contact not found"));
        if (req.getName() != null) contact.setName(req.getName());
        if (req.getPhone() != null) contact.setPhone(req.getPhone());
        if (req.getRelationship() != null) contact.setRelationship(req.getRelationship());
        return contactRepository.save(contact);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @AuthenticationPrincipal UserDetails ud) {
        contactRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
