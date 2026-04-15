package com.workload.monitor.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.workload.monitor.dto.request.ChangePasswordRequest;
import com.workload.monitor.dto.request.LoginRequest;
import com.workload.monitor.dto.request.ResetPasswordRequest;
import com.workload.monitor.dto.response.AuthResponse;
import com.workload.monitor.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthService authService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /auth/change-password-mail - should change password by email")
    void shouldChangePasswordByEmail() throws Exception {
        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setEmail("john.doe@company.com");
        request.setNewPassword("NewPass@123");
        request.setConfirmPassword("NewPass@123");

        doNothing().when(authService).changePasswordByEmail(any(ChangePasswordRequest.class));

        mockMvc.perform(post("/auth/change-password-mail")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Password changed successfully"));

        verify(authService).changePasswordByEmail(any(ChangePasswordRequest.class));
    }

    @Test
    @DisplayName("POST /auth/login - should login successfully")
    void shouldLoginSuccessfully() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setEmail("john.doe@company.com");
        request.setPassword("TempPass@123");

        AuthResponse authResponse = new AuthResponse();
        authResponse.setToken("jwt-token-123");
        authResponse.setRole("EMPLOYEE");
        authResponse.setFullName("John Doe");
        authResponse.setEmail("john.doe@company.com");
        authResponse.setFirstLogin(true);

        when(authService.login(any(LoginRequest.class), any(HttpServletRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Login successful"))
                .andExpect(jsonPath("$.data.token").value("jwt-token-123"))
                .andExpect(jsonPath("$.data.role").value("EMPLOYEE"))
                .andExpect(jsonPath("$.data.fullName").value("John Doe"))
                .andExpect(jsonPath("$.data.email").value("john.doe@company.com"));
    }

    @Test
    @DisplayName("POST /auth/reset-password - should reset password successfully")
    void shouldResetPasswordSuccessfully() throws Exception {
        ResetPasswordRequest request = new ResetPasswordRequest();
        request.setNewPassword("NewPass@123");
        request.setConfirmPassword("NewPass@123");

        doNothing().when(authService).resetPassword(any(ResetPasswordRequest.class), eq("john.doe@company.com"));

        mockMvc.perform(post("/auth/reset-password")
                        .with(user("john.doe@company.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Password reset successfully"));

        verify(authService).resetPassword(any(ResetPasswordRequest.class), eq("john.doe@company.com"));
    }

    @Test
    @DisplayName("POST /auth/change-password - should change password successfully")
    void shouldChangePasswordSuccessfully() throws Exception {
        ResetPasswordRequest request = new ResetPasswordRequest();
        request.setNewPassword("ChangedPass@456");
        request.setConfirmPassword("ChangedPass@456");

        doNothing().when(authService).changePassword(any(ResetPasswordRequest.class), eq("john.doe@company.com"));

        mockMvc.perform(post("/auth/change-password")
                        .with(user("john.doe@company.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Password changed successfully"));

        verify(authService).changePassword(any(ResetPasswordRequest.class), eq("john.doe@company.com"));
    }
}
