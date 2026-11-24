package com.autonexa.fuel.repository;

import com.autonexa.fuel.model.FuelSale;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FuelSaleRepository extends JpaRepository<FuelSale, Long> {
    List<FuelSale> findTop100ByOrderBySoldAtDesc();
}
