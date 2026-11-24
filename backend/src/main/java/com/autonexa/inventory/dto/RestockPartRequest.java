package com.autonexa.inventory.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RestockPartRequest(
    @NotNull Long partId,
    @Min(1) int quantityAdded,
    @Size(max = 60) String referenceCode,
    @Size(max = 255) String notes
) {}