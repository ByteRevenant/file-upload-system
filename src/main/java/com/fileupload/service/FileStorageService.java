package com.fileupload.service;

import com.fileupload.exception.ApiException;
import com.fileupload.model.FileRecord;
import com.fileupload.repository.FileRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class FileStorageService {

    private final FileRepository fileRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public FileStorageService(FileRepository fileRepository) {
        this.fileRepository = fileRepository;
    }

    public FileRecord store(MultipartFile file, Long userId) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot upload an empty file");
        }

        try {
            Path userDir = Paths.get(uploadDir, String.valueOf(userId));
            Files.createDirectories(userDir);

            String originalFilename = StringUtils.cleanPath(
                    file.getOriginalFilename() != null ? file.getOriginalFilename() : "unnamed");
            String storedFilename = UUID.randomUUID() + "_" + originalFilename;
            Path targetPath = userDir.resolve(storedFilename);

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            FileRecord record = new FileRecord();
            record.setUserId(userId);
            record.setOriginalFilename(originalFilename);
            record.setStoredFilename(storedFilename);
            record.setFilePath(targetPath.toString());
            record.setFileSize(file.getSize());

            return fileRepository.save(record);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store file: " + e.getMessage());
        }
    }

    public List<FileRecord> listFiles(Long userId) {
        return fileRepository.findByUserId(userId);
    }

    public FileRecord getFileForOwner(Long fileId, Long userId) {
        FileRecord record = fileRepository.findById(fileId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "File not found"));
        if (!record.getUserId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You don't have access to this file");
        }
        return record;
    }
}
