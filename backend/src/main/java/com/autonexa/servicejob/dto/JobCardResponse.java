package com.autonexa.servicejob.dto;

import com.autonexa.servicejob.model.JobCardStatus;
import java.math.BigDecimal;
import java.time.Instant;

public record JobCardResponse(
    Long id,
    String jobNumber,
    Long bookingId,
    String bookingCode,
    String customerEmail,
    String licensePlate,
    String vehicleSummary,
    String serviceName,
    String bayNumber,
    String technicianEmail,
    JobCardStatus status,
    String diagnosticNotes,
    BigDecimal labourCost,
    BigDecimal partsCost,
    BigDecimal totalCost,
    Instant startedAt,
    Instant completedAt,
    Instant updatedAt
) {}