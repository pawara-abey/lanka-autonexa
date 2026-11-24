package com.autonexa.fuel.repository;

import com.autonexa.fuel.model.FuelCode;
import com.autonexa.fuel.model.FuelType;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface FuelTypeRepository extends JpaRepository<FuelType, Long> {
    Optional<FuelType> findByCode(FuelCode code);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT f FROM FuelType f WHERE f.id = :id")
    Optional<FuelType> findByIdForUpdate(@Param("id") Long id);
}
