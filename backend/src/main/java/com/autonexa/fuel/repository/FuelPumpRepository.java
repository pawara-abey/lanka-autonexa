package com.autonexa.fuel.repository;

import com.autonexa.fuel.model.FuelPump;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FuelPumpRepository extends JpaRepository<FuelPump, Long> {
    boolean existsByPumpCode(String pumpCode);
    List<FuelPump> findAllByActiveTrueOrderByPumpCodeAsc();
}
