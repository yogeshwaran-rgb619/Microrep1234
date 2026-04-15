package com.workload.monitor.serviceimpl;
 
import com.workload.monitor.dto.request.CreateUserRequest;
import com.workload.monitor.dto.request.UpdateConfigRequest;
import com.workload.monitor.dto.request.UpdateUserRequest;
import com.workload.monitor.dto.response.*;
import com.workload.monitor.entity.*;
import com.workload.monitor.exception.BadRequestException;
import com.workload.monitor.exception.ResourceNotFoundException;
import com.workload.monitor.repository.*;
import com.workload.monitor.service.AdminService;
import com.workload.monitor.service.EmailService;
import com.workload.monitor.util.PasswordGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import java.time.LocalDateTime;
 
@Service
public class AdminServiceImpl implements AdminService {
 
	public static final String con="User not found";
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
 
    public AdminServiceImpl(UserRepository userRepository, RoleRepository roleRepository,
                            LoginLogRepository loginLogRepository,
                            SystemConfigRepository systemConfigRepository,
                            WorkloadEntryRepository workloadEntryRepository,
                            BurnoutResultRepository burnoutResultRepository,
                            PasswordEncoder passwordEncoder, EmailService emailService,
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
 
    // ─── Helper: normalize role name ────────────────────────────────────────────
    // Converts "EMPLOYEE" → "ROLE_EMPLOYEE", leaves "ROLE_EMPLOYEE" unchanged
    private RoleEntity resolveRole(String roleName) {
        // DB stores "EMPLOYEE", "MANAGER", "ADMIN"
        // Frontend sends "EMPLOYEE" or "MANAGER"
        // Strip ROLE_ prefix if accidentally present
        String normalized = roleName.toUpperCase()
            .replace("ROLE_", "")  // "ROLE_EMPLOYEE" → "EMPLOYEE"
            .trim();
     
        return roleRepository.findByName(normalized)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Role not found: " + normalized +
                ". Valid roles: ADMIN, MANAGER, EMPLOYEE"
            ));
    }
 
    // ─── Create User ─────────────────────────────────────────────────────────────
    @Override
    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new BadRequestException("Email already in use: " + request.getEmail());
 
        // ✅ Fixed: uses resolveRole() — normalizes EMPLOYEE → ROLE_EMPLOYEE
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
            User mgr = userRepository.findById(request.getReportingManagerId())
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            user.setReportingManager(mgr);
        }
 
        User saved = userRepository.save(user);
        emailService.sendWelcomeEmail(saved.getEmail(), saved.getUsername(), tempPassword);
        log.info("Created user: {} role: {}", saved.getEmail(), role.getName());
        return mapToUserResponse(saved);
    }
 
    // ─── Update User ─────────────────────────────────────────────────────────────
    @Override
    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(con + id));
 
        if (request.getFullName() != null)
            user.setFullName(request.getFullName());
 
        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail()))
                throw new BadRequestException("Email already in use");
            user.setEmail(request.getEmail());
        }
 
        if (request.getReportingManagerId() != null) {
            User mgr = userRepository.findById(request.getReportingManagerId())
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            user.setReportingManager(mgr);
        }
 
        log.info("Updated user: {}", user.getEmail());
        return mapToUserResponse(userRepository.save(user));
    }
 
    // ─── Toggle User Status ───────────────────────────────────────────────────────
    @Override
    @Transactional
    public UserResponse toggleUserStatus(Long id, boolean active) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(con + id));
        user.setActive(active);
        log.info("{} user: {}", active ? "Activated" : "Deactivated", user.getEmail());
        return mapToUserResponse(userRepository.save(user));
    }
 
    // ─── Assign Manager ───────────────────────────────────────────────────────────
    @Override
    @Transactional
    public UserResponse assignManager(Long userId, Long managerId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException(con + userId));
        User mgr = userRepository.findById(managerId)
            .orElseThrow(() -> new ResourceNotFoundException("Manager not found: " + managerId));
        user.setReportingManager(mgr);
        log.info("Assigned manager {} to user {}", mgr.getEmail(), user.getEmail());
        return mapToUserResponse(userRepository.save(user));
    }
 
    // ─── Reset Password ───────────────────────────────────────────────────────────
    @Override
    @Transactional
    public void resetUserPassword(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException(con + userId));
        String tempPassword = passwordGenerator.generate(12);
        user.setPassword(passwordEncoder.encode(tempPassword));
        user.setFirstLogin(true);
        userRepository.save(user);
        emailService.sendWelcomeEmail(user.getEmail(), user.getUsername(), tempPassword);
        log.info("Admin reset password for user {}", user.getEmail());
    }
 
    // ─── Get All Users ────────────────────────────────────────────────────────────
    @Override
    public List<UserResponse> getAllUsers(String roleFilter, Boolean activeFilter) {
        return userRepository.findAll().stream()
            .filter(u -> {
                if (roleFilter == null) return true;
                // Strip ROLE_ prefix to match DB values
                String normalized = roleFilter.toUpperCase().replace("ROLE_", "").trim();
                return u.getRole().getName().equalsIgnoreCase(normalized);
            })
            .filter(u -> activeFilter == null || u.isActive() == activeFilter)
            .map(this::mapToUserResponse)
            .collect(Collectors.toList());
    }
 
    // ─── Get User By ID ───────────────────────────────────────────────────────────
    @Override
    public UserResponse getUserById(Long id) {
        return mapToUserResponse(userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(con + id)));
    }
 
    // ─── Login Logs ───────────────────────────────────────────────────────────────
    

    @Override
    @Transactional(readOnly = true)
    public Page<LoginLogResponse> getLoginLogs(
            int page,
            int size,
            String status,
            String email,
            LocalDateTime startDate,
            LocalDateTime endDate
    ) {
        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "loginTime")
        );

        return loginLogRepository
                .findWithFilters(status, email, startDate, endDate, pageable)
                .map(this::mapToLogResponse);
    }
    
 
    // ─── System Config ────────────────────────────────────────────────────────────
    @Override
    public List<ConfigResponse> getAllConfig() {
        return systemConfigRepository.findAll()
            .stream()
            .map(this::mapToConfigResponse)
            .collect(Collectors.toList());
    }
 
    @Override
    @Transactional
    public ConfigResponse updateConfig(String key, UpdateConfigRequest request) {
        SystemConfig config = systemConfigRepository.findByConfigKey(key)
            .orElseThrow(() -> new ResourceNotFoundException("Config not found: " + key));
        config.setConfigValue(request.getConfigValue());
        if (request.getDescription() != null)
            config.setDescription(request.getDescription());
        log.info("Config '{}' updated to '{}'", key, request.getConfigValue());
        return mapToConfigResponse(systemConfigRepository.save(config));
    }
 
    // ─── System Health ────────────────────────────────────────────────────────────
    @Override
    public SystemHealthResponse getSystemHealth() {
        SystemHealthResponse resp = new SystemHealthResponse();
        resp.setTotalUsers(userRepository.count());
        resp.setActiveUsers(userRepository.countActiveUsers());
        resp.setEntriesToday(workloadEntryRepository.countTodayEntries(LocalDate.now()));
        resp.setLastLoginTime(
            loginLogRepository
                .findTopByStatusOrderByLoginTimeDesc("SUCCESS")
                .map(LoginLog::getLoginTime)
                .orElse(null)
        );
        resp.setStatus("UP");
        return resp;
    }
 
    // ─── Burnout Results ──────────────────────────────────────────────────────────
    @Override
    @Transactional(readOnly = true)
    public List<BurnoutResponse> getAllBurnoutResults() {
        return burnoutResultRepository.findAllWithUser()
            .stream()
            .map(r -> {
                BurnoutResponse resp = new BurnoutResponse();
                resp.setUserId(r.getUser().getId());
                resp.setFullName(r.getUser().getFullName());
                resp.setBurnoutLevel(r.getBurnoutLevel());
                resp.setReason(r.getReason());
                resp.setCalculatedAt(r.getCalculatedAt());
                resp.setPeriodStart(r.getPeriodStart());
                resp.setPeriodEnd(r.getPeriodEnd());
                return resp;
            })
            .collect(Collectors.toList());
    }
 
    // ─── Mappers ──────────────────────────────────────────────────────────────────
    private UserResponse mapToUserResponse(User u) {
        UserResponse r = new UserResponse();
        r.setId(u.getId());
        r.setUsername(u.getUsername());
        r.setEmail(u.getEmail());
        r.setFullName(u.getFullName());
        r.setRole(u.getRole().getName());
        r.setActive(u.isActive());
        if (u.getReportingManager() != null)
            r.setReportingManagerName(u.getReportingManager().getFullName());
        return r;
    }
 
    private LoginLogResponse mapToLogResponse(LoginLog l) {
        LoginLogResponse r = new LoginLogResponse();
        r.setId(l.getId());
        r.setEmail(l.getEmail());
        if (l.getUser() != null) r.setFullName(l.getUser().getFullName());
        r.setLoginTime(l.getLoginTime());
        r.setIpAddress(l.getIpAddress());
        r.setStatus(l.getStatus());
        return r;
    }
 
    private ConfigResponse mapToConfigResponse(SystemConfig c) {
        ConfigResponse r = new ConfigResponse();
        r.setId(c.getId());
        r.setConfigKey(c.getConfigKey());
        r.setConfigValue(c.getConfigValue());
        r.setDescription(c.getDescription());
        r.setUpdatedAt(c.getUpdatedAt());
        return r;
    }
}
 