package com.autonexa.inventory.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record IssuePartToJobRequest(
    @NotNull Long jobCardId,
    @NotNull Long partId,
    @Min(1) int quantityUsed
) {}