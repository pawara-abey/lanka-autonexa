package com.autonexa.fuel.dto;

import java.math.BigDecimal;
import java.util.List;

public record FuelSummaryResponse(
    BigDecimal totalLitresSold,
    BigDecimal totalRevenue,
    long totalTransactions,
    long lowStockFuelCount,
    List<FuelTypeResponse> fuelTypes
) {}
