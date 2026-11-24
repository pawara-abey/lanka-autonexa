package com.autonexa.fuel.controller;

import com.autonexa.fuel.dto.*;
import com.autonexa.fuel.model.FuelCode;
import com.autonexa.fuel.service.FuelService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/fuel")
public class FuelController {

    private final FuelService fuelService;

    public FuelController(FuelService fuelService) {
        this.fuelService = fuelService;
    }

    @GetMapping("/types")
    public ResponseEntity<List<FuelTypeResponse>> getFuelTypes() {
        return ResponseEntity.ok(fuelService.getAllFuelTypes());
    }

    @PatchMapping("/types/{code}/price")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FuelTypeResponse> updatePrice(
            @PathVariable FuelCode code,
            @Valid @RequestBody UpdateFuelPriceRequest request) {
        return ResponseEntity.ok(fuelService.updatePrice(code, request));
    }

    @GetMapping("/pumps")
    public ResponseEntity<List<PumpResponse>> getPumps() {
        return ResponseEntity.ok(fuelService.getAllPumps());
    }

    @PostMapping("/pumps")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PumpResponse> createPump(@Valid @RequestBody CreatePumpRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fuelService.createPump(request));
    }

    @PutMapping("/pumps/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PumpResponse> updatePump(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePumpRequest request) {
        return ResponseEntity.ok(fuelService.updatePump(id, request));
    }

    @DeleteMapping("/pumps/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deletePump(@PathVariable Long id) {
        fuelService.deletePump(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/refills")
    @PreAuthorize("hasAnyRole('ADMIN', 'FUEL_ATTENDANT')")
    public ResponseEntity<RefillResponse> recordRefill(
            @Valid @RequestBody CreateRefillRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fuelService.recordRefill(request, authentication.getName()));
    }

    @GetMapping("/refills")
    public ResponseEntity<List<RefillResponse>> getRefills() {
        return ResponseEntity.ok(fuelService.getRecentRefills());
    }

    @PostMapping("/sales")
    @PreAuthorize("hasAnyRole('ADMIN', 'FUEL_ATTENDANT')")
    public ResponseEntity<FuelSaleResponse> recordSale(
            @Valid @RequestBody CreateFuelSaleRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fuelService.recordSale(request, authentication.getName()));
    }

    @GetMapping("/sales")
    public ResponseEntity<List<FuelSaleResponse>> getSales() {
        return ResponseEntity.ok(fuelService.getRecentSales());
    }

    @GetMapping("/summary")
    public ResponseEntity<FuelSummaryResponse> getSummary() {
        return ResponseEntity.ok(fuelService.getSummary());
    }
}
