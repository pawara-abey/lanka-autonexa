package com.autonexa.servicejob.dto;

import com.autonexa.servicejob.model.JobCardStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record UpdateJobCardRequest(
    @Size(max = 25) String bayNumber,
    @Size(max = 150) String technicianEmail,
    JobCardStatus status,
    @Size(max = 500) String diagnosticNotes,
    @DecimalMin(value = "0.00", inclusive = true) BigDecimal labourCost,
    @DecimalMin(value = "0.00", inclusive = true) BigDecimal partsCost
) {}