// FILE: src/main/java/com/workload/monitor/controller/EmployeeController.java
package com.workload.monitor.controller;

import com.workload.monitor.dto.request.WorkloadEntryRequest;
import com.workload.monitor.dto.response.*;
import com.workload.monitor.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/employee")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @PostMapping("/workload")
    public ResponseEntity<ApiResponse<WorkloadEntryResponse>> submitWorkload(
            @Valid @RequestBody WorkloadEntryRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok("Workload submitted successfully",
                employeeService.submitWorkload(request, userDetails.getUsername())));
    }

    @GetMapping("/workload/history")
    public ResponseEntity<ApiResponse<List<WorkloadEntryResponse>>> getHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.ok("Workload history",
                employeeService.getWorkloadHistory(userDetails.getUsername(), startDate, endDate)));
    }

    @GetMapping("/burnout")
    public ResponseEntity<ApiResponse<BurnoutResponse>> getBurnout(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok("Burnout prediction",
                employeeService.getBurnout(userDetails.getUsername())));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserResponse>> getProfile(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok("User profile",
                employeeService.getProfile(userDetails.getUsername())));
    }
}
