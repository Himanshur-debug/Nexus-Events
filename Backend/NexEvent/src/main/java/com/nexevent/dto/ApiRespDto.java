package com.nexevent.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ApiRespDto {
    private String message;
    private LocalDateTime timestamp;

    public ApiRespDto(String message) {
        this.message = message;
        this.timestamp = LocalDateTime.now();
    }
}
