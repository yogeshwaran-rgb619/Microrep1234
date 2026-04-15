package com.workload.monitor.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.util.Collections;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.workload.monitor.dto.request.CreateUserRequest;
import com.workload.monitor.dto.request.UpdateUserRequest;
import com.workload.monitor.dto.response.LoginLogResponse;
import com.workload.monitor.dto.response.UserResponse;
import com.workload.monitor.service.AdminService;
@WebMvcTest(AdminController.class)
@AutoConfigureMockMvc(addFilters = false)
public class AdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AdminService adminService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /admin/users - create user")
    void createUser_success() throws Exception {
        CreateUserRequest req = new CreateUserRequest();
        req.setFullName("John Doe");
        req.setEmail("john@company.com");
        req.setRole("EMPLOYEE");

        UserResponse resp = new UserResponse();
        resp.setId(1L);
        resp.setFullName("John Doe");

        when(adminService.createUser(any())).thenReturn(resp);

        mockMvc.perform(post("/admin/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("GET /admin/users - list users")
    void getUsers_success() throws Exception {
        UserResponse user = new UserResponse();
        user.setId(1L);

        when(adminService.getAllUsers("EMPLOYEE", true))
                .thenReturn(Collections.singletonList(user));

        mockMvc.perform(get("/admin/users")
                .param("role", "EMPLOYEE")
                .param("active", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(1));
    }

    @Test
    @DisplayName("GET /admin/users/{id}")
    void getUserById_success() throws Exception {
        UserResponse user = new UserResponse();
        user.setId(5L);

        when(adminService.getUserById(5L)).thenReturn(user);

        mockMvc.perform(get("/admin/users/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(5));
    }

    @Test
    @DisplayName("PUT /admin/users/{id}")
    void updateUser_success() throws Exception {
        UpdateUserRequest req = new UpdateUserRequest();
        req.setFullName("Updated Name");

        UserResponse resp = new UserResponse();
        resp.setFullName("Updated Name");

        when(adminService.updateUser(eq(1L), any())).thenReturn(resp);

        mockMvc.perform(put("/admin/users/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Updated Name"));
    }

    @Test
    @DisplayName("PUT /admin/users/{id}/status")
    void toggleStatus_success() throws Exception {
        UserResponse resp = new UserResponse();
        resp.setActive(false);

        when(adminService.toggleUserStatus(1L, false)).thenReturn(resp);

        mockMvc.perform(put("/admin/users/1/status")
                .param("active", "false"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(false));
    }

    @Test
    @DisplayName("PUT /admin/users/{id}/reset-password")
    void resetPassword_success() throws Exception {
        doNothing().when(adminService).resetUserPassword(3L);

        mockMvc.perform(put("/admin/users/3/reset-password"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Password reset and sent via email"));

        verify(adminService).resetUserPassword(3L);
    }

    @Test
    @DisplayName("GET /admin/logs")
    void getLogs_success() throws Exception {
        LoginLogResponse log = new LoginLogResponse();
        log.setId(1L);
        log.setLoginTime(LocalDateTime.now());

        PageImpl<LoginLogResponse> page =
                new PageImpl<>(Collections.singletonList(log),
                        PageRequest.of(0, 10), 1);

        when(adminService.getLoginLogs(anyInt(), anyInt(), any(), any(), any(), any()))
                .thenReturn(page);

        mockMvc.perform(get("/admin/logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].id").value(1));
    }

    @Test
    @DisplayName("POST /admin/users - validation error")
    void createUser_validationFailure() throws Exception {
        CreateUserRequest req = new CreateUserRequest(); // missing fields

        mockMvc.perform(post("/admin/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }
}
