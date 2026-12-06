package com.taskplanner.backend.service;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.security.spec.InvalidKeySpecException;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.taskplanner.backend.model.AppUser;
import com.taskplanner.backend.model.UserSession;
import com.taskplanner.backend.repository.AppUserRepository;
import com.taskplanner.backend.repository.UserSessionRepository;

@Service
public class AuthService {

    private static final Pattern COM_EMAIL_PATTERN =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.com$", Pattern.CASE_INSENSITIVE);
    private static final int SALT_BYTES = 16;
    private static final int PBKDF2_ITERATIONS = 65536;
    private static final int KEY_LENGTH = 256;

    private final AppUserRepository userRepository;
    private final UserSessionRepository sessionRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(
            AppUserRepository userRepository,
            UserSessionRepository sessionRepository) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
    }

    public void ensureDefaultUser() {
        String defaultEmail = "user123@mail.com";
        if (!userRepository.existsByEmailIgnoreCase(defaultEmail)) {
            AppUser defaultUser = new AppUser();
            defaultUser.setName("User");
            defaultUser.setEmail(defaultEmail);
            defaultUser.setPasswordHash(hashPassword("12345"));
            userRepository.save(defaultUser);
        }
    }

    public Map<String, Object> signup(String name, String email, String password) {
        String trimmedName = name == null ? "" : name.trim();
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase();

        if (trimmedName.isEmpty() || normalizedEmail.isEmpty() || password == null || password.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please fill in all fields");
        }

        if (!COM_EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a valid .com email address");
        }

        if (password.length() < 5) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 5 characters");
        }

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists");
        }

        AppUser user = new AppUser();
        user.setName(trimmedName);
        user.setEmail(normalizedEmail);
        user.setPasswordHash(hashPassword(password));
        AppUser savedUser = userRepository.save(user);

        return toUserDto(savedUser);
    }

    public Map<String, Object> login(String email, String password) {
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase();

        if (normalizedEmail.isEmpty() || password == null || password.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter your email and password");
        }

        if (!COM_EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid .com email address");
        }

        AppUser user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid email or password"));

        if (!verifyPassword(password, user.getPasswordHash())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password");
        }

        String token = UUID.randomUUID() + "-" + UUID.randomUUID();
        UserSession session = new UserSession();
        session.setToken(token);
        session.setUserEmail(user.getEmail());
        sessionRepository.save(session);

        return Map.of(
                "token", token,
                "user", toUserDto(user));
    }

    public AppUser resolveUser(String authHeader) {
        String token = extractBearerToken(authHeader);
        if (token == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required");
        }

        UserSession session = sessionRepository.findByToken(token)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Session expired or invalid. Please login again."));

        return userRepository.findByEmailIgnoreCase(session.getUserEmail())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Account not found. Please login again."));
    }

    public String resolveUserEmail(String authHeader) {
        return resolveUser(authHeader).getEmail();
    }

    public Map<String, Object> getCurrentUser(String authHeader) {
        return toUserDto(resolveUser(authHeader));
    }

    @Transactional
    public void logout(String authHeader) {
        String token = extractBearerToken(authHeader);
        if (token != null) {
            sessionRepository.deleteByToken(token);
        }
    }

    private Map<String, Object> toUserDto(AppUser user) {
        return Map.of(
                "id", user.getId(),
                "name", user.getName(),
                "email", user.getEmail());
    }

    private String extractBearerToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = authHeader.substring(7).trim();
        return token.isEmpty() ? null : token;
    }

    private String hashPassword(String password) {
        byte[] salt = new byte[SALT_BYTES];
        secureRandom.nextBytes(salt);
        byte[] hash = pbkdf2(password, salt);
        return Base64.getEncoder().encodeToString(salt) + ":" + Base64.getEncoder().encodeToString(hash);
    }

    private boolean verifyPassword(String password, String storedValue) {
        if (storedValue == null || !storedValue.contains(":")) {
            return false;
        }
        String[] parts = storedValue.split(":", 2);
        byte[] salt = Base64.getDecoder().decode(parts[0]);
        byte[] expectedHash = Base64.getDecoder().decode(parts[1]);
        byte[] actualHash = pbkdf2(password, salt);
        return MessageDigest.isEqual(expectedHash, actualHash);
    }

    private byte[] pbkdf2(String password, byte[] salt) {
        try {
            PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, PBKDF2_ITERATIONS, KEY_LENGTH);
            SecretKeyFactory factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
            return factory.generateSecret(spec).getEncoded();
        } catch (NoSuchAlgorithmException | InvalidKeySpecException ex) {
            throw new IllegalStateException("Password hashing unavailable", ex);
        }
    }
}
