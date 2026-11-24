package com.autonexa.inventory.model;

import com.autonexa.servicejob.model.ServiceJobCard;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "job_part_usages")
public class JobPartUsage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "job_card_id", nullable = false)
    private ServiceJobCard jobCard;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "part_id", nullable = false)
    private SparePart part;

    @Column(name = "quantity_used", nullable = false)
    private int quantityUsed;

    @Column(name = "unit_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "line_total", nullable = false, precision = 12, scale = 2)
    private BigDecimal lineTotal;

    @Column(name = "used_by_email", nullable = false, length = 150)
    private String usedByEmail;

    @Column(name = "used_at", nullable = false, updatable = false)
    private Instant usedAt;

    @PrePersist
    protected void onCreate() {
        if (this.usedAt == null) this.usedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public ServiceJobCard getJobCard() { return jobCard; }
    public void setJobCard(ServiceJobCard jobCard) { this.jobCard = jobCard; }
    public SparePart getPart() { return part; }
    public void setPart(SparePart part) { this.part = part; }
    public int getQuantityUsed() { return quantityUsed; }
    public void setQuantityUsed(int quantityUsed) { this.quantityUsed = quantityUsed; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
    public BigDecimal getLineTotal() { return lineTotal; }
    public void setLineTotal(BigDecimal lineTotal) { this.lineTotal = lineTotal; }
    public String getUsedByEmail() { return usedByEmail; }
    public void setUsedByEmail(String usedByEmail) { this.usedByEmail = usedByEmail; }
    public Instant getUsedAt() { return usedAt; }
}