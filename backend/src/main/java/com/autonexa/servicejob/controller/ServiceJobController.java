package com.autonexa.servicejob.controller;

import com.autonexa.servicejob.dto.*;
import com.autonexa.servicejob.service.ServiceJobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/service")
public class ServiceJobController {

    private final ServiceJobService serviceJobService;

    public ServiceJobController(ServiceJobService serviceJobService) {
        this.serviceJobService = serviceJobService;
    }

    @GetMapping("/packages")
    public ResponseEntity<List<ServicePackageResponse>> getPackages() {
        return ResponseEntity.ok(serviceJobService.getServicePackages());
    }

    @PostMapping("/vehicles")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<VehicleResponse> registerVehicle(
            @Valid @RequestBody CreateVehicleRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(serviceJobService.registerVehicle(request, authentication.getName()));
    }

    @GetMapping("/vehicles")
    public ResponseEntity<List<VehicleResponse>> getVehicles(Authentication authentication) {
        boolean isAdmin = hasRole(authentication, "ROLE_ADMIN");
        return ResponseEntity.ok(serviceJobService.getVehicles(authentication.getName(), isAdmin));
    }

    @PostMapping("/bookings")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody CreateBookingRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(serviceJobService.createBooking(request, authentication.getName()));
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingResponse>> getBookings(Authentication authentication) {
        boolean isPrivileged = hasRole(authentication, "ROLE_ADMIN")
                || hasRole(authentication, "ROLE_SERVICE_TECHNICIAN")
                || hasRole(authentication, "ROLE_CUSTOMER_RELATIONS_OFFICER");
        return ResponseEntity.ok(serviceJobService.getBookings(authentication.getName(), isPrivileged));
    }

    @PatchMapping("/bookings/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(
            @PathVariable Long id,
            Authentication authentication) {
        boolean isPrivileged = hasRole(authentication, "ROLE_ADMIN")
                || hasRole(authentication, "ROLE_CUSTOMER_RELATIONS_OFFICER");
        return ResponseEntity.ok(serviceJobService.cancelBooking(id, authentication.getName(), isPrivileged));
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<JobCardResponse>> getJobCards(Authentication authentication) {
        String role = extractPrimaryRole(authentication);
        return ResponseEntity.ok(serviceJobService.getJobCards(authentication.getName(), role));
    }

    @PatchMapping("/jobs/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SERVICE_TECHNICIAN')")
    public ResponseEntity<JobCardResponse> updateJobCard(
            @PathVariable Long id,
            @Valid @RequestBody UpdateJobCardRequest request) {
        return ResponseEntity.ok(serviceJobService.updateJobCard(id, request));
    }

    private boolean hasRole(Authentication auth, String roleName) {
        if (auth == null) return false;
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(roleName::equals);
    }

    private String extractPrimaryRole(Authentication auth) {
        if (auth == null) return "";
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .map(r -> r.startsWith("ROLE_") ? r.substring(5) : r)
                .findFirst()
                .orElse("");
    }
}