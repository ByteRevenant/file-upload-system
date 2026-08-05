package com.fileupload.controller;

import com.fileupload.dto.ApiResponse;
import com.fileupload.dto.ForgotPasswordRequest;
import com.fileupload.dto.LoginRequest;
import com.fileupload.dto.ResetPasswordRequest;
import com.fileupload.dto.SignupRequest;
import com.fileupload.model.User;
import com.fileupload.service.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse> signup(@Valid @RequestBody SignupRequest request) {
        userService.signup(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse(true, "Signup successful. Check your email to verify your account."));
    }

    @GetMapping("/verify")
    public ResponseEntity<ApiResponse> verify(@RequestParam String token) {
        userService.verify(token);
        return ResponseEntity.ok(new ApiResponse(true, "Email verified. You can now log in."));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse> login(@Valid @RequestBody LoginRequest request, HttpSession session) {
        User user = userService.login(request);
        session.setAttribute("userId", user.getId());
        session.setAttribute("username", user.getUsername());
        return ResponseEntity.ok(new ApiResponse(true, "Login successful"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        userService.forgotPassword(request);
        // Same message whether or not the email exists — see comment in UserService for why.
        return ResponseEntity.ok(new ApiResponse(true, "If that email is registered, a reset link has been sent."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        userService.resetPassword(request);
        return ResponseEntity.ok(new ApiResponse(true, "Password reset successful. You can now log in."));
    }


    @PostMapping("/logout")
    public ResponseEntity<ApiResponse> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok(new ApiResponse(true, "Logged out"));
    }
}
