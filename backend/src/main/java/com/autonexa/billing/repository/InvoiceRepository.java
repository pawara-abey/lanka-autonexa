package com.autonexa.billing.repository;
import com.autonexa.billing.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByJobCardId(Long jobCardId);
    List<Invoice> findAllByOrderByIssuedAtDesc();
}