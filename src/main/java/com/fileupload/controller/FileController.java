package com.fileupload.controller;

import com.fileupload.exception.ApiException;
import com.fileupload.model.FileRecord;
import com.fileupload.service.FileStorageService;
import jakarta.servlet.http.HttpSession;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileStorageService fileStorageService;

    public FileController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/upload")
    public ResponseEntity<FileRecord> upload(@RequestParam("file") MultipartFile file, HttpSession session) {
        Long userId = requireLogin(session);
        FileRecord record = fileStorageService.store(file, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(record);
    }

    @GetMapping
    public ResponseEntity<List<FileRecord>> listFiles(HttpSession session) {
        Long userId = requireLogin(session);
        return ResponseEntity.ok(fileStorageService.listFiles(userId));
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> download(@PathVariable Long id, HttpSession session) {
        Long userId = requireLogin(session);
        FileRecord record = fileStorageService.getFileForOwner(id, userId);

        try {
            Path path = Paths.get(record.getFilePath());
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists()) {
                throw new ApiException(HttpStatus.NOT_FOUND, "File is missing from disk");
            }
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + record.getOriginalFilename() + "\"")
                    .body(resource);
        } catch (MalformedURLException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not read file path");
        }
    }

    private Long requireLogin(HttpSession session) {
        Object userId = session.getAttribute("userId");
        if (userId == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Please log in first");
        }
        return (Long) userId;
    }
}
