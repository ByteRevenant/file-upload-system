package com.fileupload.repository;

import com.fileupload.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static final RowMapper<User> USER_ROW_MAPPER = (rs, rowNum) -> {
        User u = new User();
        u.setId(rs.getLong("id"));
        u.setUsername(rs.getString("username"));
        u.setEmail(rs.getString("email"));
        u.setPassword(rs.getString("password"));
        u.setEnabled(rs.getBoolean("enabled"));
        u.setVerificationToken(rs.getString("verification_token"));
        u.setResetToken(rs.getString("reset_token"));
        Timestamp expiry = rs.getTimestamp("reset_token_expiry");
        u.setResetTokenExpiry(expiry != null ? expiry.toLocalDateTime() : null);
        return u;
    };

    public User save(User user) {
        String sql = "INSERT INTO users (username, email, password, enabled, verification_token) VALUES (?, ?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, user.getUsername());
            ps.setString(2, user.getEmail());
            ps.setString(3, user.getPassword());
            ps.setBoolean(4, user.isEnabled());
            ps.setString(5, user.getVerificationToken());
            return ps;
        }, keyHolder);
        user.setId(keyHolder.getKey().longValue());
        return user;
    }

    public Optional<User> findByEmail(String email) {
        List<User> results = jdbcTemplate.query("SELECT * FROM users WHERE email = ?", USER_ROW_MAPPER, email);
        return results.stream().findFirst();
    }

    public Optional<User> findById(Long id) {
        List<User> results = jdbcTemplate.query("SELECT * FROM users WHERE id = ?", USER_ROW_MAPPER, id);
        return results.stream().findFirst();
    }

    public Optional<User> findByUsername(String username) {
        List<User> results = jdbcTemplate.query("SELECT * FROM users WHERE username = ?", USER_ROW_MAPPER, username);
        return results.stream().findFirst();
    }

    public Optional<User> findByUsernameOrEmail(String value) {
        List<User> results = jdbcTemplate.query(
                "SELECT * FROM users WHERE username = ? OR email = ?", USER_ROW_MAPPER, value, value);
        return results.stream().findFirst();
    }

    public Optional<User> findByVerificationToken(String token) {
        List<User> results = jdbcTemplate.query(
                "SELECT * FROM users WHERE verification_token = ?", USER_ROW_MAPPER, token);
        return results.stream().findFirst();
    }

    public void enableUser(Long id) {
        jdbcTemplate.update("UPDATE users SET enabled = TRUE, verification_token = NULL WHERE id = ?", id);
    }

    public void setResetToken(Long userId, String token, LocalDateTime expiry) {
        jdbcTemplate.update("UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?",
                token, Timestamp.valueOf(expiry), userId);
    }

    public Optional<User> findByResetToken(String token) {
        List<User> results = jdbcTemplate.query("SELECT * FROM users WHERE reset_token = ?", USER_ROW_MAPPER, token);
        return results.stream().findFirst();
    }

    public void updatePasswordAndClearResetToken(Long userId, String newHashedPassword) {
        jdbcTemplate.update(
                "UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?",
                newHashedPassword, userId);
    }

    public boolean existsByEmail(String email) {
        Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users WHERE email = ?", Integer.class, email);
        return count != null && count > 0;
    }

    public boolean existsByUsername(String username) {
        Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users WHERE username = ?", Integer.class, username);
        return count != null && count > 0;
    }
}