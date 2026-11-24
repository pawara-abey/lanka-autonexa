package com.autonexa.inventory.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record SparePartResponse(
    Long id,
    String partCode,
    String name,
    String category,
    BigDecimal unitPrice,
    int stockQuantity,
    int reorderLevel,
    boolean lowStock,
    String supplierName,
    Instant updatedAt
) {}