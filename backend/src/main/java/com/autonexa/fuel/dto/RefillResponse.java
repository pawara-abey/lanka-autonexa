package com.autonexa.fuel.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record RefillResponse(
    Long id,
    String fuelCode,
    String fuelName,
    BigDecimal litresAdded,
    String supplierName,
    String deliveryReference,
    String recordedByEmail,
    Instant refilledAt
) {}
