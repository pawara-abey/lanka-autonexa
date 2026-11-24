package com.autonexa.servicejob.repository;

import com.autonexa.servicejob.model.ServiceBooking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceBookingRepository extends JpaRepository<ServiceBooking, Long> {
    List<ServiceBooking> findAllByCustomerEmailOrderByCreatedAtDesc(String customerEmail);
    List<ServiceBooking> findAllByOrderByCreatedAtDesc();
}