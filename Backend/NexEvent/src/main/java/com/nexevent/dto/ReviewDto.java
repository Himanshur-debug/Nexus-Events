package com.nexevent.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class ReviewDto {
    private UUID reviewId;
    private Integer rating;
    private String comment;
    private LocalDateTime reviewDate;
    private String customerUsername;
}