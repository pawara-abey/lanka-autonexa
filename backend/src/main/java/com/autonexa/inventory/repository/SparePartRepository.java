package com.autonexa.inventory.repository;

import com.autonexa.inventory.model.SparePart;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SparePartRepository extends JpaRepository<SparePart, Long> {
    boolean existsByPartCode(String partCode);
    List<SparePart> findAllByActiveTrueOrderByNameAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM SparePart p WHERE p.id = :id")
    Optional<SparePart> findByIdForUpdate(@Param("id") Long id);
}