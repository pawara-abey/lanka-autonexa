package com.autonexa.inventory.repository;

import com.autonexa.inventory.model.SparePartMovement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SparePartMovementRepository extends JpaRepository<SparePartMovement, Long> {
    List<SparePartMovement> findTop100ByOrderByCreatedAtDesc();
}