package com.autonexa.fuel.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "fuel_types")
public class FuelType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, unique = true, length = 30)
    private FuelCode code;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(name = "unit_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "stock_litres", nullable = false, precision = 14, scale = 3)
    private BigDecimal stockLitres;

    @Column(name = "tank_capacity_litres", nullable = false, precision = 14, scale = 3)
    private BigDecimal tankCapacityLitres;

    @Column(name = "low_stock_threshold_litres", nullable = false, precision = 14, scale = 3)
    private BigDecimal lowStockThresholdLitres;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    protected void touch() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public FuelCode getCode() { return code; }
    public void setCode(FuelCode code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
    public BigDecimal getStockLitres() { return stockLitres; }
    public void setStockLitres(BigDecimal stockLitres) { this.stockLitres = stockLitres; }
    public BigDecimal getTankCapacityLitres() { return tankCapacityLitres; }
    public void setTankCapacityLitres(BigDecimal tankCapacityLitres) { this.tankCapacityLitres = tankCapacityLitres; }
    public BigDecimal getLowStockThresholdLitres() { return lowStockThresholdLitres; }
    public void setLowStockThresholdLitres(BigDecimal lowStockThresholdLitres) { this.lowStockThresholdLitres = lowStockThresholdLitres; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getUpdatedAt() { return updatedAt; }
}
