package com.autonexa.crm.controller;

import com.autonexa.crm.model.CustomerFeedback;
import com.autonexa.crm.repository.CustomerFeedbackRepository;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/crm")
public class CrmController {
    private final CustomerFeedbackRepository feedbackRepository;
    public CrmController(CustomerFeedbackRepository feedbackRepository) { this.feedbackRepository = feedbackRepository; }

    @GetMapping("/feedback")
    public List<CustomerFeedback> listFeedback() { return feedbackRepository.findAllByOrderByCreatedAtDesc(); }

    @PostMapping("/feedback")
    public CustomerFeedback createFeedback(@RequestBody CustomerFeedback fb) {
        if (fb.getStatus() == null || fb.getStatus().isBlank()) fb.setStatus("OPEN");
        return feedbackRepository.save(fb);
    }

    @PatchMapping("/feedback/{id}/respond")
    public CustomerFeedback respond(@PathVariable Long id, @RequestBody Map<String, String> body) {
        CustomerFeedback fb = feedbackRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Feedback not found"));
        fb.setCroResponse(body.get("croResponse"));
        fb.setStatus(body.getOrDefault("status", "RESOLVED"));
        return feedbackRepository.save(fb);
    }
}