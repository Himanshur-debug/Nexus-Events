package com.nexevent.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.nexevent.custom_exception.ApiException;
import com.nexevent.service.FileStorageService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.Set;

@Service
public class S3FileStorageServiceImpl implements FileStorageService {

    private static final Logger logger = LoggerFactory.getLogger(S3FileStorageServiceImpl.class);
    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024; // 5 MB
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
    );

    private final Cloudinary cloudinary;

    public S3FileStorageServiceImpl(
            @Value("${cloudinary.cloud-name}") String cloudName,
            @Value("${cloudinary.api-key}") String apiKey,
            @Value("${cloudinary.api-secret}") String apiSecret) {
        this.cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret,
                "secure", true));
    }

    @Override
    public String uploadFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException("Cannot upload an empty file.");
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new ApiException("File size exceeds the maximum allowed limit of 5 MB.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new ApiException("Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed.");
        }

        try {
            Map<?, ?> uploadResult = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap("resource_type", "image"));

            Object secureUrl = uploadResult.get("secure_url");
            if (secureUrl == null) {
                throw new ApiException("Upload succeeded but no image URL was returned.");
            }
            return secureUrl.toString();
        } catch (IOException e) {
            logger.error("Failed to upload file to Cloudinary", e);
            throw new ApiException("Failed to upload image. Please try again.");
        }
    }

    @Override
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || fileUrl.isBlank()) {
            return;
        }

        String publicId = extractPublicId(fileUrl);
        if (publicId == null || publicId.isBlank()) {
            logger.warn("Could not determine Cloudinary public ID from URL: {}", fileUrl);
            return;
        }

        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
        } catch (IOException e) {
            logger.error("Failed to delete file '{}' from Cloudinary: {}", publicId, e.getMessage());
        }
    }

    private String extractPublicId(String fileUrl) {
        int lastSlash = fileUrl.lastIndexOf('/');
        if (lastSlash < 0 || lastSlash == fileUrl.length() - 1) {
            return null;
        }
        String fileName = fileUrl.substring(lastSlash + 1);
        int queryIdx = fileName.indexOf('?');
        if (queryIdx >= 0) {
            fileName = fileName.substring(0, queryIdx);
        }
        int lastDot = fileName.lastIndexOf('.');
        return lastDot > 0 ? fileName.substring(0, lastDot) : fileName;
    }
}
