package com.autonexa.fuel.dto;

import com.autonexa.fuel.model.FuelCode;
import com.autonexa.fuel.model.PumpStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdatePumpRequest(
    @NotBlank @Size(max = 80) String pumpName,
    @NotNull FuelCode fuelCode,
    @NotNull PumpStatus status,
    boolean active
) {}
