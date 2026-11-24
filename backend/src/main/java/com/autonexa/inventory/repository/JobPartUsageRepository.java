package com.autonexa.inventory.repository;

import com.autonexa.inventory.model.JobPartUsage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobPartUsageRepository extends JpaRepository<JobPartUsage, Long> {
    List<JobPartUsage> findAllByJobCardIdOrderByUsedAtDesc(Long jobCardId);
    List<JobPartUsage> findTop100ByOrderByUsedAtDesc();
}