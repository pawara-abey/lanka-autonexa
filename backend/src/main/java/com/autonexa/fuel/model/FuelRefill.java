package com.autonexa.fuel.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "fuel_refills")
public class FuelRefill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "fuel_type_id", nullable = false)
    private FuelType fuelType;

    @Column(name = "litres_added", nullable = false, precision = 14, scale = 3)
    private BigDecimal litresAdded;

    @Column(name = "supplier_name", length = 120)
    private String supplierName;

    @Column(name = "delivery_reference", length = 80)
    private String deliveryReference;

    @Column(name = "recorded_by_email", nullable = false, length = 150)
    private String recordedByEmail;

    @Column(name = "refilled_at", nullable = false)
    private Instant refilledAt;

    @PrePersist
    protected void onCreate() {
        if (this.refilledAt == null) {
            this.refilledAt = Instant.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public FuelType getFuelType() { return fuelType; }
    public void setFuelType(FuelType fuelType) { this.fuelType = fuelType; }
    public BigDecimal getLitresAdded() { return litresAdded; }
    public void setLitresAdded(BigDecimal litresAdded) { this.litresAdded = litresAdded; }
    public String getSupplierName() { return supplierName; }
    public void setSupplierName(String supplierName) { this.supplierName = supplierName; }
    public String getDeliveryReference() { return deliveryReference; }
    public void setDeliveryReference(String deliveryReference) { this.deliveryReference = deliveryReference; }
    public String getRecordedByEmail() { return recordedByEmail; }
    public void setRecordedByEmail(String recordedByEmail) { this.recordedByEmail = recordedByEmail; }
    public Instant getRefilledAt() { return refilledAt; }
    public void setRefilledAt(Instant refilledAt) { this.refilledAt = refilledAt; }
}
