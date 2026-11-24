package com.autonexa.fuel.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record UpdateFuelPriceRequest(
    @NotNull @DecimalMin(value = "0.01", inclusive = true) BigDecimal unitPrice
) {}
