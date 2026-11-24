package com.autonexa.servicejob.repository;

import com.autonexa.servicejob.model.ServicePackage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ServicePackageRepository extends JpaRepository<ServicePackage, Long> {
    List<ServicePackage> findAllByActiveTrueOrderByIdAsc();
    Optional<ServicePackage> findByCode(String code);
}