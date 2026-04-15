package com.workload.monitor.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.workload.monitor.dto.request.WorkloadEntryRequest;
import com.workload.monitor.dto.response.BurnoutDistributionResponse;
import com.workload.monitor.dto.response.BurnoutResponse;
import com.workload.monitor.dto.response.HeatMapResponse;
import com.workload.monitor.dto.response.TeamAnalyticsResponse;
import com.workload.monitor.dto.response.UserResponse;
import com.workload.monitor.dto.response.WorkloadEntryResponse;
import com.workload.monitor.service.ManagerService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ManagerController.class)
@AutoConfigureMockMvc(addFilters = false)
class ManagerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ManagerService managerService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("GET /manager/team - should return team members")
    void shouldReturnTeamMembers() throws Exception {
        UserResponse user = new UserResponse();
        user.setId(2L);
        user.setUsername("john.doe123");
        user.setFullName("John Doe");
        user.setEmail("john.doe@company.com");
        user.setRole("EMPLOYEE");
        user.setActive(true);

        when(managerService.getTeamMembers("manager@company.com")).thenReturn(Collections.singletonList(user));

        mockMvc.perform(get("/manager/team").with(user("manager@company.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Team members"))
                .andExpect(jsonPath("$.data[0].id").value(2));
    }

    @Test
    @DisplayName("GET /manager/team/{id}/workload - should return member workload")
    void shouldReturnMemberWorkload() throws Exception {
        WorkloadEntryResponse response = new WorkloadEntryResponse();
        response.setId(11L);
        response.setEntryDate(LocalDate.of(2026, 4, 15));
        response.setStressLevel(7);
        response.setTaskCategory("DEVELOPMENT");
        response.setWorkIntensity("HIGH");
        response.setCreatedAt(LocalDateTime.of(2026, 4, 15, 10, 0));

        when(managerService.getTeamMemberWorkload(2L, "manager@company.com")).thenReturn(Collections.singletonList(response));

        mockMvc.perform(get("/manager/team/2/workload").with(user("manager@company.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Member workload"))
                .andExpect(jsonPath("$.data[0].id").value(11));
    }

    
}
