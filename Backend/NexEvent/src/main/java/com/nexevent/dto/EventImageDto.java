package com.nexevent.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class EventImageDto {
    private UUID imageId;
    private String imageUrl;
    private String description;
    private LocalDateTime uploadDate;
}