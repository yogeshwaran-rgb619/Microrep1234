package com.workload.monitor.serviceImpl;

import com.workload.monitor.dto.request.CreateUserRequest;
import com.workload.monitor.dto.request.UpdateConfigRequest;
import com.workload.monitor.dto.request.UpdateUserRequest;
import com.workload.monitor.dto.response.BurnoutResponse;
import com.workload.monitor.dto.response.ConfigResponse;
import com.workload.monitor.dto.response.LoginLogResponse;
import com.workload.monitor.dto.response.SystemHealthResponse;
import com.workload.monitor.dto.response.UserResponse;
import com.workload.monitor.entity.BurnoutResult;
import com.workload.monitor.entity.LoginLog;
import com.workload.monitor.entity.RoleEntity;
import com.workload.monitor.entity.SystemConfig;
import com.workload.monitor.entity.User;
import com.workload.monitor.exception.BadRequestException;
import com.workload.monitor.exception.ResourceNotFoundException;
import com.workload.monitor.repository.BurnoutResultRepository;
import com.workload.monitor.repository.LoginLogRepository;
import com.workload.monitor.repository.RoleRepository;
import com.workload.monitor.repository.SystemConfigRepository;
import com.workload.monitor.repository.UserRepository;
import com.workload.monitor.repository.WorkloadEntryRepository;
import com.workload.monitor.service.AdminService;
import com.workload.monitor.service.EmailService;
import com.workload.monitor.util.PasswordGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminServiceImpl implements AdminService {

    private static final Logger log = LoggerFactory.getLogger(AdminServiceImpl.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final LoginLogRepository loginLogRepository;
    private final SystemConfigRepository systemConfigRepository;
    private final WorkloadEntryRepository workloadEntryRepository;
    private final BurnoutResultRepository burnoutResultRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final PasswordGenerator passwordGenerator;

    public AdminServiceImpl(UserRepository userRepository,
                            RoleRepository roleRepository,
                            LoginLogRepository loginLogRepository,
                            SystemConfigRepository systemConfigRepository,
                            WorkloadEntryRepository workloadEntryRepository,
                            BurnoutResultRepository burnoutResultRepository,
                            PasswordEncoder passwordEncoder,
                            EmailService emailService,
                            PasswordGenerator passwordGenerator) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.loginLogRepository = loginLogRepository;
        this.systemConfigRepository = systemConfigRepository;
        this.workloadEntryRepository = workloadEntryRepository;
        this.burnoutResultRepository = burnoutResultRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.passwordGenerator = passwordGenerator;
    }

    private RoleEntity resolveRole(String roleName) {
        String normalized = roleName == null ? "" : roleName.toUpperCase().replace("ROLE_", "").trim();
        return roleRepository.findByName(normalized)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + normalized));
    }

    @Override
    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already in use: " + request.getEmail());
        }

        RoleEntity role = resolveRole(request.getRole());
        String tempPassword = passwordGenerator.generate(12);
        String username = passwordGenerator.generateUsername(request.getFullName());
        int tries = 0;
        while (userRepository.existsByUsername(username) && tries < 10) {
            username = passwordGenerator.generateUsername(request.getFullName());
            tries++;
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(tempPassword));
        user.setRole(role);
        user.setFirstLogin(true);
        user.setActive(true);

        if (request.getReportingManagerId() != null) {
            User manager = userRepository.findById(request.getReportingManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            user.setReportingManager(manager);
        }

        User saved = userRepository.save(user);
        emailService.sendWelcomeEmail(saved.getEmail(), saved.getUsername(), tempPassword);
        log.info("Created user: {} role: {}", saved.getEmail(), role.getName());
        return mapToUserResponse(saved);
    }

    @Override
    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank() && !request.getEmail().equalsIgnoreCase(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new BadRequestException("Email already in use");
            }
            user.setEmail(request.getEmail());
        }
        if (request.getReportingManagerId() != null) {
            User manager = userRepository.findById(request.getReportingManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            user.setReportingManager(manager);
        }

        return mapToUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse toggleUserStatus(Long id, boolean active) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        user.setActive(active);
        return mapToUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse assignManager(Long userId, Long managerId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        User manager = userRepository.findById(managerId)
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found: " + managerId));
        user.setReportingManager(manager);
        return mapToUserResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public void resetUserPassword(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        String tempPassword = passwordGenerator.generate(12);
        user.setPassword(passwordEncoder.encode(tempPassword));
        user.setFirstLogin(true);
        userRepository.save(user);
        emailService.sendWelcomeEmail(user.getEmail(), user.getUsername(), tempPassword);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers(String roleFilter, Boolean activeFilter) {
        return userRepository.findAll().stream()
                .filter(u -> roleFilter == null || u.getRole().getName().equalsIgnoreCase(roleFilter.replace("ROLE_", "").trim()))
                .filter(u -> activeFilter == null || u.isActive() == activeFilter)
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        return mapToUserResponse(userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id)));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<LoginLogResponse> getLoginLogs(int page, int size, String status, String email,
                                               LocalDateTime startDate, LocalDateTime endDate) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "loginTime"));
        return loginLogRepository.findWithFilters(status, email, startDate, endDate, pageable)
                .map(this::mapToLogResponse);
        
    }

    @Override
    @Transactional(readOnly = true)
    public List<ConfigResponse> getAllConfig() {
        return systemConfigRepository.findAll().stream()
                .map(this::mapToConfigResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ConfigResponse updateConfig(String key, UpdateConfigRequest request) {
        SystemConfig config = systemConfigRepository.findByConfigKey(key)
                .orElseThrow(() -> new ResourceNotFoundException("Config not found: " + key));
        config.setConfigValue(request.getConfigValue());
        if (request.getDescription() != null) {
            config.setDescription(request.getDescription());
        }
        return mapToConfigResponse(systemConfigRepository.save(config));
    }

    @Override
    @Transactional(readOnly = true)
    public SystemHealthResponse getSystemHealth() {
        SystemHealthResponse response = new SystemHealthResponse();
        response.setStatus("UP");
        response.setTotalUsers(userRepository.count());
        response.setActiveUsers(userRepository.countActiveUsers());
        response.setEntriesToday(workloadEntryRepository.countTodayEntries(LocalDate.now()));
        response.setLastLoginTime(loginLogRepository.findTopByStatusOrderByLoginTimeDesc("SUCCESS")
                .map(LoginLog::getLoginTime)
                .orElse(null));
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public List<BurnoutResponse> getAllBurnoutResults() {
        return burnoutResultRepository.findAllWithUser().stream()
                .map(this::mapToBurnoutResponse)
                .collect(Collectors.toList());
    }

    private UserResponse mapToUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole() != null ? user.getRole().getName() : null);
        response.setActive(user.isActive());
        if (user.getReportingManager() != null) {
            response.setReportingManagerName(user.getReportingManager().getFullName());
        }
        return response;
    }

    private LoginLogResponse mapToLogResponse(LoginLog logEntity) {
        LoginLogResponse response = new LoginLogResponse();
        response.setId(logEntity.getId());
        response.setEmail(logEntity.getEmail());
        response.setFullName(logEntity.getUser() != null ? logEntity.getUser().getFullName() : null);
        response.setLoginTime(logEntity.getLoginTime());
        response.setIpAddress(logEntity.getIpAddress());
        response.setStatus(logEntity.getStatus());
        return response;
    }

    private ConfigResponse mapToConfigResponse(SystemConfig config) {
        ConfigResponse response = new ConfigResponse();
        response.setId(config.getId());
        response.setConfigKey(config.getConfigKey());
        response.setConfigValue(config.getConfigValue());
        response.setDescription(config.getDescription());
        response.setUpdatedAt(config.getUpdatedAt());
        return response;
    }

    private BurnoutResponse mapToBurnoutResponse(BurnoutResult result) {
        BurnoutResponse response = new BurnoutResponse();
        response.setUserId(result.getUser() != null ? result.getUser().getId() : null);
        response.setFullName(result.getUser() != null ? result.getUser().getFullName() : null);
        response.setBurnoutLevel(result.getBurnoutLevel());
        response.setReason(result.getReason());
        response.setCalculatedAt(result.getCalculatedAt());
        response.setPeriodStart(result.getPeriodStart());
        response.setPeriodEnd(result.getPeriodEnd());
        return response;
    }
}
