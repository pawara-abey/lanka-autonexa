package com.autonexa.fuel.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record FuelTypeResponse(
    Long id,
    String code,
    String name,
    BigDecimal unitPrice,
    BigDecimal stockLitres,
    BigDecimal tankCapacityLitres,
    BigDecimal lowStockThresholdLitres,
    boolean lowStock,
    Instant updatedAt
) {}
