package com.autonexa.crm.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "customer_feedback")
public class CustomerFeedback {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_name", nullable = false, length = 120)
    private String customerName;

    @Column(name = "customer_email", nullable = false, length = 150)
    private String customerEmail;

    @Column(name = "booking_code", length = 40)
    private String bookingCode;

    @Column(nullable = false)
    private Integer rating;

    @Column(nullable = false, length = 50)
    private String category;

    @Column(nullable = false, length = 1000)
    private String comments;

    @Column(nullable = false, length = 30)
    private String status = "OPEN";

    @Column(name = "cro_response", length = 1000)
    private String croResponse;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() { if (this.createdAt == null) this.createdAt = Instant.now(); }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public String getBookingCode() { return bookingCode; }
    public void setBookingCode(String bookingCode) { this.bookingCode = bookingCode; }
    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getComments() { return comments; }
    public void setComments(String comments) { this.comments = comments; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCroResponse() { return croResponse; }
    public void setCroResponse(String croResponse) { this.croResponse = croResponse; }
    public Instant getCreatedAt() { return createdAt; }
}