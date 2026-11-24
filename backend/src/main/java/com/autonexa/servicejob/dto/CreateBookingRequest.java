package com.autonexa.servicejob.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CreateBookingRequest(
    @NotNull Long vehicleId,
    @NotBlank @Size(max = 30) String packageCode,
    @NotNull LocalDate preferredDate,
    @NotBlank @Size(max = 30) String timeSlot,
    @Size(max = 300) String customerNotes
) {}