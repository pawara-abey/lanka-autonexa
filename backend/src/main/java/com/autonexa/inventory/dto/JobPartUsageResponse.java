package com.autonexa.inventory.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record JobPartUsageResponse(
    Long id,
    Long jobCardId,
    String jobNumber,
    String licensePlate,
    Long partId,
    String partCode,
    String partName,
    int quantityUsed,
    BigDecimal unitPrice,
    BigDecimal lineTotal,
    String usedByEmail,
    Instant usedAt
) {}