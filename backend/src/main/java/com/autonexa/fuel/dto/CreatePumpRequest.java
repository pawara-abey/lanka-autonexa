package com.autonexa.fuel.dto;

import com.autonexa.fuel.model.FuelCode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreatePumpRequest(
    @NotBlank @Size(max = 30) String pumpCode,
    @NotBlank @Size(max = 80) String pumpName,
    @NotNull FuelCode fuelCode
) {}
