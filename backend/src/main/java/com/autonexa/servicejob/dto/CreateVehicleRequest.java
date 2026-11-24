package com.autonexa.servicejob.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateVehicleRequest(
    @NotBlank @Size(max = 30) String licensePlate,
    @NotBlank @Size(max = 60) String make,
    @NotBlank @Size(max = 60) String model,
    @Min(1950) @Max(2030) int manufactureYear,
    @Size(max = 30) String fuelTypeHint
) {}