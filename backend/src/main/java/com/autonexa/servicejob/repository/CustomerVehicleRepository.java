package com.autonexa.servicejob.repository;

import com.autonexa.servicejob.model.CustomerVehicle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomerVehicleRepository extends JpaRepository<CustomerVehicle, Long> {
    boolean existsByLicensePlate(String licensePlate);
    List<CustomerVehicle> findAllByOwnerEmailOrderByCreatedAtDesc(String ownerEmail);
}