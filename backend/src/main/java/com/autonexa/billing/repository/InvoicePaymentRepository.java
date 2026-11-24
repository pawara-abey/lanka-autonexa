package com.autonexa.billing.repository;
import com.autonexa.billing.model.InvoicePayment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface InvoicePaymentRepository extends JpaRepository<InvoicePayment, Long> {
    List<InvoicePayment> findAllByOrderByPaidAtDesc();
}