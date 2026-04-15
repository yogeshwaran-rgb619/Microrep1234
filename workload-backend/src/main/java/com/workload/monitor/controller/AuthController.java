// FILE: src/main/java/com/workload/monitor/controller/AuthController.java
package com.workload.monitor.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.workload.monitor.dto.request.ChangePasswordRequest;
import com.workload.monitor.dto.request.LoginRequest;
import com.workload.monitor.dto.request.ResetPasswordRequest;
import com.workload.monitor.dto.response.ApiResponse;
import com.workload.monitor.dto.response.AuthResponse;
import com.workload.monitor.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }
    
    @PostMapping("/change-password-mail")
    public ResponseEntity<?> changePasswordByEmail(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePasswordByEmail(request);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    } 		  
   
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {
        AuthResponse response = authService.login(request, httpRequest);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        authService.resetPassword(request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Password reset successfully", null));
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ResetPasswordRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        authService.changePassword(request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Password changed successfully", null));
    }
}
