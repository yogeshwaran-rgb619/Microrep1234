// FILE: src/main/java/com/workload/monitor/controller/ManagerController.java
package com.workload.monitor.controller;

import com.workload.monitor.dto.request.WorkloadEntryRequest;
import com.workload.monitor.dto.response.*;
import com.workload.monitor.service.ManagerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/manager")
public class ManagerController {

    private final ManagerService managerService;

    public ManagerController(ManagerService managerService) {
        this.managerService = managerService;
    }

    @GetMapping("/team")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getTeam(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Team members", managerService.getTeamMembers(u.getUsername())));
    }

    @GetMapping("/team/{id}/workload")
    public ResponseEntity<ApiResponse<List<WorkloadEntryResponse>>> getMemberWorkload(
            @PathVariable Long id, @AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Member workload",
                managerService.getTeamMemberWorkload(id, u.getUsername())));
    }

    @GetMapping("/team/{id}/burnout")
    public ResponseEntity<ApiResponse<BurnoutResponse>> getMemberBurnout(
            @PathVariable Long id, @AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Member burnout",
                managerService.getTeamMemberBurnout(id, u.getUsername())));
    }

    @GetMapping("/analytics/weekly")
    public ResponseEntity<ApiResponse<List<TeamAnalyticsResponse>>> weekly(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Weekly analytics",
                managerService.getWeeklyAnalytics(u.getUsername())));
    }

    @GetMapping("/analytics/monthly")
    public ResponseEntity<ApiResponse<List<TeamAnalyticsResponse>>> monthly(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Monthly analytics",
                managerService.getMonthlyAnalytics(u.getUsername())));
    }

    @GetMapping("/analytics/heatmap")
    public ResponseEntity<ApiResponse<List<HeatMapResponse>>> heatmap(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Stress heatmap", managerService.getHeatMap(u.getUsername())));
    }

    @GetMapping("/analytics/burnout-distribution")
    public ResponseEntity<ApiResponse<BurnoutDistributionResponse>> burnoutDist(@AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Burnout distribution",
                managerService.getBurnoutDistribution(u.getUsername())));
    }

    @PostMapping("/workload")
    public ResponseEntity<ApiResponse<WorkloadEntryResponse>> submitWorkload(
            @Valid @RequestBody WorkloadEntryRequest request, @AuthenticationPrincipal UserDetails u) {
        return ResponseEntity.ok(ApiResponse.ok("Workload submitted",
                managerService.submitManagerWorkload(request, u.getUsername())));
    }
}
