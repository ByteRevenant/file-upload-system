package com.fileupload.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.base-url}")
    private String baseUrl;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendVerificationEmail(String toEmail, String username, String token) {
        String link = baseUrl + "/api/auth/verify?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject("Confirm your File Upload System account");
        message.setText(
                "Hi " + username + ",\n\n" +
                "Thanks for signing up. Please confirm your account by opening this link:\n" +
                link + "\n\n" +
                "If you didn't create this account, you can ignore this email."
        );git

        mailSender.send(message);
    }

    public void sendPasswordResetEmail(String email, String username, String token) {
        String link = baseUrl + "/api/auth/reset-password?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(email);
        message.setSubject("Reset your File Upload System account password");
        message.setText(
                "Hi " + username + ",\n\n" +
                        "We received a request to reset your account password. This link expires in 30 minutes: \n" +
                        link + "\n\n" +
                        "If you didn't request this, you can safely ignore this email - your password won't be change."
        );
        mailSender.send(message);
    }
}
