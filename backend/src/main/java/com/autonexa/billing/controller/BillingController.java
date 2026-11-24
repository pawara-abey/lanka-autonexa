package com.autonexa.billing.controller;

import com.autonexa.billing.model.Invoice;
import com.autonexa.billing.model.InvoicePayment;
import com.autonexa.billing.repository.InvoicePaymentRepository;
import com.autonexa.billing.repository.InvoiceRepository;
import com.autonexa.servicejob.model.ServiceJobCard;
import com.autonexa.servicejob.repository.ServiceJobCardRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1/billing")
public class BillingController {
    private final InvoiceRepository invoiceRepository;
    private final InvoicePaymentRepository paymentRepository;
    private final ServiceJobCardRepository jobCardRepository;

    public BillingController(InvoiceRepository invoiceRepository, InvoicePaymentRepository paymentRepository, ServiceJobCardRepository jobCardRepository) {
        this.invoiceRepository = invoiceRepository;
        this.paymentRepository = paymentRepository;
        this.jobCardRepository = jobCardRepository;
    }

    @GetMapping("/invoices")
    public List<Object> listInvoices() {
        List<Object> out = new ArrayList<>();
        for (Invoice inv : invoiceRepository.findAllByOrderByIssuedAtDesc()) {
            out.add(toMap(inv));
        }
        return out;
    }

    @GetMapping("/payments")
    public List<Object> listPayments() {
        List<Object> out = new ArrayList<>();
        for (InvoicePayment p : paymentRepository.findAllByOrderByPaidAtDesc()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", p.getId());
            m.put("paymentReference", p.getPaymentReference());
            m.put("invoiceNumber", p.getInvoice().getInvoiceNumber());
            m.put("amount", p.getAmount());
            m.put("paymentMethod", p.getPaymentMethod());
            m.put("recordedBy", p.getRecordedBy());
            m.put("paidAt", p.getPaidAt());
            out.add(m);
        }
        return out;
    }

    @PostMapping("/invoices/generate")
    @Transactional
    public ResponseEntity<Object> generateInvoice(@RequestBody Map<String, Object> req) {
        Long jobCardId = Long.valueOf(String.valueOf(req.get("jobCardId")));
        if (invoiceRepository.findByJobCardId(jobCardId).isPresent()) {
            Map<String, Object> err = new LinkedHashMap<>();
            err.put("message", "Invoice already generated for this job card.");
            return ResponseEntity.badRequest().body(err);
        }
        ServiceJobCard job = jobCardRepository.findById(jobCardId).orElseThrow(() -> new IllegalArgumentException("Job card not found"));
        BigDecimal discount = req.get("discountAmount") != null ? new BigDecimal(String.valueOf(req.get("discountAmount"))) : BigDecimal.ZERO;
        BigDecimal labour = job.getLabourCost() != null ? job.getLabourCost() : BigDecimal.ZERO;
        BigDecimal parts = job.getPartsCost() != null ? job.getPartsCost() : BigDecimal.ZERO;
        BigDecimal totalBeforeDisc = job.getTotalCost() != null ? job.getTotalCost() : labour.add(parts);
        BigDecimal pkgAmt = totalBeforeDisc.subtract(labour).subtract(parts).max(BigDecimal.ZERO);
        BigDecimal grand = totalBeforeDisc.subtract(discount).max(BigDecimal.ZERO);

        Invoice inv = new Invoice();
        inv.setInvoiceNumber("INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        inv.setJobCard(job);
        inv.setCustomerEmail(job.getBooking().getCustomerEmail());
        inv.setVehiclePlate(job.getBooking().getVehicle().getLicensePlate());
        inv.setPackageAmount(pkgAmt);
        inv.setLabourAmount(labour);
        inv.setPartsAmount(parts);
        inv.setDiscountAmount(discount);
        inv.setGrandTotal(grand);
        inv.setPaidAmount(BigDecimal.ZERO);
        inv.setStatus("UNPAID");
        inv.setNotes(req.get("notes") != null ? String.valueOf(req.get("notes")) : null);
        return ResponseEntity.ok(toMap(invoiceRepository.save(inv)));
    }

    @PostMapping("/invoices/{id}/pay")
    @Transactional
    public ResponseEntity<Object> recordPayment(@PathVariable Long id, @RequestBody Map<String, Object> req, Authentication auth) {
        Invoice inv = invoiceRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Invoice not found"));
        BigDecimal amount = new BigDecimal(String.valueOf(req.get("amount")));
        String method = req.get("paymentMethod") != null ? String.valueOf(req.get("paymentMethod")) : "CASH";

        InvoicePayment pay = new InvoicePayment();
        pay.setPaymentReference("PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        pay.setInvoice(inv);
        pay.setAmount(amount);
        pay.setPaymentMethod(method);
        pay.setRecordedBy(auth != null ? auth.getName() : "accounts@autonexa.lk");
        paymentRepository.save(pay);

        BigDecimal newPaid = inv.getPaidAmount().add(amount);
        inv.setPaidAmount(newPaid);
        if (newPaid.compareTo(inv.getGrandTotal()) >= 0) {
            inv.setStatus("PAID");
            inv.setPaidAt(Instant.now());
        } else {
            inv.setStatus("PARTIAL");
        }
        return ResponseEntity.ok(toMap(invoiceRepository.save(inv)));
    }

    private Map<String, Object> toMap(Invoice inv) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", inv.getId());
        m.put("invoiceNumber", inv.getInvoiceNumber());
        m.put("jobCardId", inv.getJobCard().getId());
        m.put("jobNumber", inv.getJobCard().getJobNumber());
        m.put("customerEmail", inv.getCustomerEmail());
        m.put("vehiclePlate", inv.getVehiclePlate());
        m.put("packageAmount", inv.getPackageAmount());
        m.put("labourAmount", inv.getLabourAmount());
        m.put("partsAmount", inv.getPartsAmount());
        m.put("discountAmount", inv.getDiscountAmount());
        m.put("grandTotal", inv.getGrandTotal());
        m.put("paidAmount", inv.getPaidAmount());
        m.put("status", inv.getStatus());
        m.put("notes", inv.getNotes());
        m.put("issuedAt", inv.getIssuedAt());
        m.put("paidAt", inv.getPaidAt());
        return m;
    }
}