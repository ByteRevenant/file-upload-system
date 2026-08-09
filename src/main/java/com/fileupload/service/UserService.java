package com.fileupload.service;

import com.fileupload.dto.ForgotPasswordRequest;
import com.fileupload.dto.LoginRequest;
import com.fileupload.dto.ResetPasswordRequest;
import com.fileupload.dto.SignupRequest;
import com.fileupload.exception.ApiException;
import com.fileupload.model.User;
import com.fileupload.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final EmailService emailService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository, EmailService emailService) {
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    public User signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already registered");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new ApiException(HttpStatus.CONFLICT, "Username already taken");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setEnabled(false);
        user.setVerificationToken(UUID.randomUUID().toString());

        User saved = userRepository.save(user);

        // If mail sending fails, the user still exists but unverified — that's acceptable
        // for a mini project, but in real life you'd retry/queue this instead of blocking signup.
        emailService.sendVerificationEmail(saved.getEmail(), saved.getUsername(), saved.getVerificationToken());

        return saved;
    }

    public void verify(String token) {
        User user = userRepository.findByVerificationToken(token)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired verification token"));
        userRepository.enableUser(user.getId());
    }

    public User login(LoginRequest request) {
        User user = userRepository.findByUsernameOrEmail(request.getUsernameOrEmail())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        if (!user.isEnabled()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Please verify your email before logging in");
        }
        return user;
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        // Deliberately don't throw an error if the email isn't found — otherwise this endpoint
        // lets anyone check which emails are registered, one guess at a time.
        userRepository.findByEmail(request.getEmail()).ifPresentOrElse(user -> {
            String token = UUID.randomUUID().toString();
            LocalDateTime expiry = LocalDateTime.now().plusMinutes(30);
            System.out.println("[FORGOT-PASSWORD] userId=" + user.getId()
                    + " generatedToken=" + token + " expiryToWrite=" + expiry);
            userRepository.setResetToken(user.getId(), token, expiry);

            // Read it straight back to prove what actually landed in the DB
            userRepository.findById(user.getId()).ifPresent(reread ->
                    System.out.println("[FORGOT-PASSWORD] readBackImmediately token=" + reread.getResetToken()
                            + " expiry=" + reread.getResetTokenExpiry()));

            emailService.sendPasswordResetEmail(user.getEmail(), user.getUsername(), token);
        }, () -> System.out.println("[FORGOT-PASSWORD] no user found for email=" + request.getEmail()));
    }

    public void resetPassword(ResetPasswordRequest request) {
        String incomingToken = request.getToken() == null ? null : request.getToken().trim();
        System.out.println("[RESET-PASSWORD] incomingToken=[" + incomingToken + "] length=" +
                (incomingToken == null ? 0 : incomingToken.length()));

        User user = userRepository.findByResetToken(incomingToken)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "TOKEN_NOT_FOUND: no user matches this token"));

        System.out.println("[RESET-PASSWORD] matched userId=" + user.getId()
                + " dbToken=[" + user.getResetToken() + "] dbExpiry=" + user.getResetTokenExpiry()
                + " now=" + LocalDateTime.now());

        if (user.getResetTokenExpiry() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "TOKEN_EXPIRY_NULL: token has no expiry set");
        }
        if (user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "TOKEN_EXPIRED: expiry=" + user.getResetTokenExpiry() + " now=" + LocalDateTime.now());
        }

        String newHashedPassword = passwordEncoder.encode(request.getNewPassword());
        userRepository.updatePasswordAndClearResetToken(user.getId(), newHashedPassword);
        System.out.println("[RESET-PASSWORD] success for userId=" + user.getId());
    }
}