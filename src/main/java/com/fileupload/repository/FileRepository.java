package com.fileupload.repository;

import com.fileupload.model.FileRecord;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
public class FileRepository {

    private final JdbcTemplate jdbcTemplate;

    public FileRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static final RowMapper<FileRecord> FILE_ROW_MAPPER = (rs, rowNum) -> {
        FileRecord f = new FileRecord();
        f.setId(rs.getLong("id"));
        f.setUserId(rs.getLong("user_id"));
        f.setOriginalFilename(rs.getString("original_filename"));
        f.setStoredFilename(rs.getString("stored_filename"));
        f.setFilePath(rs.getString("file_path"));
        f.setFileSize(rs.getLong("file_size"));
        return f;
    };

    public FileRecord save(FileRecord record) {
        String sql = "INSERT INTO files (user_id, original_filename, stored_filename, file_path, file_size) VALUES (?, ?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, record.getUserId());
            ps.setString(2, record.getOriginalFilename());
            ps.setString(3, record.getStoredFilename());
            ps.setString(4, record.getFilePath());
            ps.setLong(5, record.getFileSize());
            return ps;
        }, keyHolder);
        record.setId(keyHolder.getKey().longValue());
        return record;
    }

    public List<FileRecord> findByUserId(Long userId) {
        return jdbcTemplate.query("SELECT * FROM files WHERE user_id = ? ORDER BY uploaded_at DESC", FILE_ROW_MAPPER, userId);
    }

    public Optional<FileRecord> findById(Long id) {
        List<FileRecord> results = jdbcTemplate.query("SELECT * FROM files WHERE id = ?", FILE_ROW_MAPPER, id);
        return results.stream().findFirst();
    }
}
