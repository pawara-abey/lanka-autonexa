package com.autonexa.fuel.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "fuel_sales")
public class FuelSale {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "receipt_number", nullable = false, unique = true, length = 40)
    private String receiptNumber;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "pump_id", nullable = false)
    private FuelPump pump;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "fuel_type_id", nullable = false)
    private FuelType fuelType;

    @Column(name = "attendant_email", nullable = false, length = 150)
    private String attendantEmail;

    @Column(nullable = false, precision = 14, scale = 3)
    private BigDecimal litres;

    @Column(name = "unit_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "total_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal totalAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false, length = 25)
    private FuelPaymentMethod paymentMethod;

    @Column(name = "sold_at", nullable = false)
    private Instant soldAt;

    @PrePersist
    protected void onCreate() {
        if (this.soldAt == null) {
            this.soldAt = Instant.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getReceiptNumber() { return receiptNumber; }
    public void setReceiptNumber(String receiptNumber) { this.receiptNumber = receiptNumber; }
    public FuelPump getPump() { return pump; }
    public void setPump(FuelPump pump) { this.pump = pump; }
    public FuelType getFuelType() { return fuelType; }
    public void setFuelType(FuelType fuelType) { this.fuelType = fuelType; }
    public String getAttendantEmail() { return attendantEmail; }
    public void setAttendantEmail(String attendantEmail) { this.attendantEmail = attendantEmail; }
    public BigDecimal getLitres() { return litres; }
    public void setLitres(BigDecimal litres) { this.litres = litres; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public FuelPaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(FuelPaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }
    public Instant getSoldAt() { return soldAt; }
    public void setSoldAt(Instant soldAt) { this.soldAt = soldAt; }
}
