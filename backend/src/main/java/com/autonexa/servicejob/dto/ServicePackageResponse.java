package com.autonexa.servicejob.dto;

import java.math.BigDecimal;

public record ServicePackageResponse(
    Long id,
    String code,
    String name,
    String description,
    BigDecimal basePrice,
    int estimatedMinutes
) {}