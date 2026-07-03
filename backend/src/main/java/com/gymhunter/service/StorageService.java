package com.gymhunter.service;

import org.springframework.web.multipart.MultipartFile;

public interface StorageService {
    /**
     * Store file and return accessible URL/path.
     */
    String store(MultipartFile file);
}
