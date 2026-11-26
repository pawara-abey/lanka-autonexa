package com.autonexa.servicejob.repository;

import com.autonexa.servicejob.model.JobCardStatus;
import com.autonexa.servicejob.model.ServiceJobCard;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ServiceJobCardRepository extends JpaRepository<ServiceJobCard, Long> {
    Optional<ServiceJobCard> findByBookingId(Long bookingId);
    List<ServiceJobCard> findAllByOrderByUpdatedAtDesc();
    List<ServiceJobCard> findAllByTechnicianEmailOrderByUpdatedAtDesc(String technicianEmail);
    long countByTechnicianEmailAndStatusIn(String technicianEmail, Collection<JobCardStatus> statuses);
}
