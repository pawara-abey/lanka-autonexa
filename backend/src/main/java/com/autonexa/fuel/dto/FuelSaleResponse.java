package com.autonexa.fuel.dto;

import com.autonexa.fuel.model.FuelPaymentMethod;
import java.math.BigDecimal;
import java.time.Instant;

public record FuelSaleResponse(
    Long id,
    String receiptNumber,
    Long pumpId,
    String pumpCode,
    String fuelCode,
    String fuelName,
    String attendantEmail,
    BigDecimal litres,
    BigDecimal unitPrice,
    BigDecimal totalAmount,
    FuelPaymentMethod paymentMethod,
    Instant soldAt
) {}