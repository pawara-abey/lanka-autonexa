package com.autonexa.servicejob.dto;

import java.time.Instant;

public record VehicleResponse(
    Long id,
    String ownerEmail,
    String licensePlate,
    String make,
    String model,
    int manufactureYear,
    String fuelTypeHint,
    Instant createdAt
) {}