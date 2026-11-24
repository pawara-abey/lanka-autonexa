package com.autonexa.fuel.dto;

import com.autonexa.fuel.model.FuelCode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CreateRefillRequest(
    @NotNull FuelCode fuelCode,
    @NotNull @DecimalMin(value = "0.001", inclusive = true) BigDecimal litresAdded,
    @Size(max = 120) String supplierName,
    @Size(max = 80) String deliveryReference
) {}
