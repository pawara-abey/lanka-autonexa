package com.autonexa.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CreateSparePartRequest(
    @NotBlank @Size(max = 40) String partCode,
    @NotBlank @Size(max = 120) String name,
    @NotBlank @Size(max = 50) String category,
    @NotNull @DecimalMin(value = "0.01", inclusive = true) BigDecimal unitPrice,
    @Min(0) int stockQuantity,
    @Min(0) int reorderLevel,
    @Size(max = 120) String supplierName
) {}