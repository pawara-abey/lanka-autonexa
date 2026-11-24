package com.autonexa.inventory.controller;

import com.autonexa.inventory.dto.*;
import com.autonexa.inventory.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/parts")
    public ResponseEntity<List<SparePartResponse>> getParts() {
        return ResponseEntity.ok(inventoryService.getParts());
    }

    @PostMapping("/parts")
    @PreAuthorize("hasAnyRole('ADMIN', 'SERVICE_TECHNICIAN')")
    public ResponseEntity<SparePartResponse> createPart(
            @Valid @RequestBody CreateSparePartRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inventoryService.createPart(request, authentication.getName()));
    }

    @PostMapping("/restock")
    @PreAuthorize("hasAnyRole('ADMIN', 'SERVICE_TECHNICIAN')")
    public ResponseEntity<SparePartResponse> restockPart(
            @Valid @RequestBody RestockPartRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(inventoryService.restockPart(request, authentication.getName()));
    }

    @PostMapping("/issue")
    @PreAuthorize("hasAnyRole('ADMIN', 'SERVICE_TECHNICIAN')")
    public ResponseEntity<JobPartUsageResponse> issuePartToJob(
            @Valid @RequestBody IssuePartToJobRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inventoryService.issuePartToJob(request, authentication.getName()));
    }

    @GetMapping("/usages")
    public ResponseEntity<List<JobPartUsageResponse>> getUsages(
            @RequestParam(required = false) Long jobCardId) {
        return ResponseEntity.ok(inventoryService.getUsages(jobCardId));
    }
}