package com.autonexa.fuel.repository;

import com.autonexa.fuel.model.FuelRefill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FuelRefillRepository extends JpaRepository<FuelRefill, Long> {
    List<FuelRefill> findTop50ByOrderByRefilledAtDesc();
}
