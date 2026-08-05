package com.fileupload.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class ForgotPasswordRequest {
    @NotBlank(message = "email is required")
    @Email(message = "email is required")
    private String email;
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
