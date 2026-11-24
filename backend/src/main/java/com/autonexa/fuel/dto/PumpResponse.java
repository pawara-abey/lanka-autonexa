package com.autonexa.fuel.dto;

import com.autonexa.fuel.model.PumpStatus;

public record PumpResponse(
    Long id,
    String pumpCode,
    String pumpName,
    Long fuelTypeId,
    String fuelCode,
    String fuelName,
    PumpStatus status,
    boolean active
) {}
