package com.workload.monitor.service;
 
import com.workload.monitor.dto.request.ChangePasswordRequest;
import com.workload.monitor.dto.request.LoginRequest;
import com.workload.monitor.dto.request.ResetPasswordRequest;
import com.workload.monitor.dto.response.AuthResponse;
import jakarta.servlet.http.HttpServletRequest;
 
public interface AuthService {
 
    AuthResponse login(LoginRequest request, HttpServletRequest httpRequest);
 
    void resetPassword(ResetPasswordRequest request, String email);
 
    void changePassword(ResetPasswordRequest request, String email);
 
    void changePasswordByEmail(ChangePasswordRequest request);
}