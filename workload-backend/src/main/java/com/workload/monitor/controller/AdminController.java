// FILE: src/main/java/com/workload/monitor/controller/AdminController.java
package com.workload.monitor.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.workload.monitor.dto.request.CreateUserRequest;
import com.workload.monitor.dto.request.UpdateConfigRequest;
import com.workload.monitor.dto.request.UpdateUserRequest;
import com.workload.monitor.dto.response.ApiResponse;
import com.workload.monitor.dto.response.BurnoutResponse;
import com.workload.monitor.dto.response.ConfigResponse;
import com.workload.monitor.dto.response.LoginLogResponse;
import com.workload.monitor.dto.response.SystemHealthResponse;
import com.workload.monitor.dto.response.UserResponse;
import com.workload.monitor.service.AdminService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/users")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@Valid @RequestBody CreateUserRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("User created", adminService.createUser(req)));
    } 

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Boolean active) {
        return ResponseEntity.ok(ApiResponse.ok("Users retrieved", adminService.getAllUsers(role, active)));
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("User retrieved", adminService.getUserById(id)));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Long id, @Valid @RequestBody UpdateUserRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("User updated", adminService.updateUser(id, req)));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<UserResponse>> toggleStatus(
            @PathVariable Long id, @RequestParam boolean active) {
        return ResponseEntity.ok(ApiResponse.ok("Status updated", adminService.toggleUserStatus(id, active)));
    }

    @PutMapping("/users/{id}/assign-manager")
    public ResponseEntity<ApiResponse<UserResponse>> assignManager(
            @PathVariable Long id, @RequestParam Long managerId) {
        return ResponseEntity.ok(ApiResponse.ok("Manager assigned", adminService.assignManager(id, managerId)));
    }

    @PutMapping("/users/{id}/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@PathVariable Long id) {
        adminService.resetUserPassword(id);
        return ResponseEntity.ok(ApiResponse.ok("Password reset and sent via email", null));
    }

    @GetMapping("/logs")
    public ResponseEntity<ApiResponse<Page<LoginLogResponse>>> getLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
                    LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
                    LocalDateTime endDate
    ) {
        Page<LoginLogResponse> logs =
                adminService.getLoginLogs(page, size, status, email, startDate, endDate);

        return ResponseEntity.ok(ApiResponse.ok("Login logs", logs));
    }

    @GetMapping("/config")
    public ResponseEntity<ApiResponse<List<ConfigResponse>>> getConfig() {
        return ResponseEntity.ok(ApiResponse.ok("System configuration", adminService.getAllConfig()));
    }

    @PutMapping("/config/{key}")
    public ResponseEntity<ApiResponse<ConfigResponse>> updateConfig(
            @PathVariable String key, @Valid @RequestBody UpdateConfigRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Configuration updated", adminService.updateConfig(key, req)));
    }

    @GetMapping("/system/health")
    public ResponseEntity<ApiResponse<SystemHealthResponse>> health() {
        return ResponseEntity.ok(ApiResponse.ok("System health", adminService.getSystemHealth()));
    }

    @GetMapping("/burnout/all")
    public ResponseEntity<ApiResponse<List<BurnoutResponse>>> allBurnout() {
        return ResponseEntity.ok(ApiResponse.ok("All burnout results", adminService.getAllBurnoutResults()));
    }
}
