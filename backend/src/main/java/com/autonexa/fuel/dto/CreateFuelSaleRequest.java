package com.autonexa.fuel.dto;

import com.autonexa.fuel.model.FuelPaymentMethod;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record CreateFuelSaleRequest(
    @NotNull Long pumpId,
    @NotNull @DecimalMin(value = "0.001", inclusive = true) BigDecimal litres,
    @NotNull FuelPaymentMethod paymentMethod
) {}
