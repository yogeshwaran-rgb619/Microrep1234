package com.workload.monitor.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.workload.monitor.dto.request.WorkloadEntryRequest;
import com.workload.monitor.dto.response.BurnoutResponse;
import com.workload.monitor.dto.response.UserResponse;
import com.workload.monitor.dto.response.WorkloadEntryResponse;
import com.workload.monitor.service.EmployeeService;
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

@WebMvcTest(EmployeeController.class)
@AutoConfigureMockMvc(addFilters = false)
class EmployeeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private EmployeeService employeeService;

    @Autowired
    private ObjectMapper objectMapper;

   

    

   

    @Test
    @DisplayName("GET /employee/profile - should return employee profile")
    void shouldReturnEmployeeProfile() throws Exception {
        UserResponse response = new UserResponse();
        response.setId(3L);
        response.setUsername("john.doe123");
        response.setFullName("John Doe");
        response.setEmail("john.doe@company.com");
        response.setRole("EMPLOYEE");
        response.setActive(true);

        when(employeeService.getProfile("john.doe@company.com")).thenReturn(response);

        mockMvc.perform(get("/employee/profile").with(user("john.doe@company.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("User profile"))
                .andExpect(jsonPath("$.data.id").value(3));
    }
}
