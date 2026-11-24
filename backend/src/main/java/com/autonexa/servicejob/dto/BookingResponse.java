package com.autonexa.servicejob.dto;

import com.autonexa.servicejob.model.BookingStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record BookingResponse(
    Long id,
    String bookingCode,
    String customerEmail,
    Long vehicleId,
    String licensePlate,
    String vehicleSummary,
    String packageCode,
    String packageName,
    BigDecimal packageBasePrice,
    LocalDate preferredDate,
    String timeSlot,
    String customerNotes,
    BookingStatus status,
    Instant createdAt
) {}