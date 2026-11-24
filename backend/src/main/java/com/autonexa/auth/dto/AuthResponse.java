package com.autonexa.auth.dto;

public record AuthResponse(
    String token,
    String tokenType,
    long expiresInMs,
    UserProfileResponse user
) {}
