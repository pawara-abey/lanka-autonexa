package com.autonexa.auth.dto;

public record UserProfileResponse(
    Long id,
    String fullName,
    String email,
    String role,
    String phone
) {}
