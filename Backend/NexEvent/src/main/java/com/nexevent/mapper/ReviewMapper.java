package com.nexevent.mapper;

import com.nexevent.dto.ReviewDto;
import com.nexevent.entities.Review;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ReviewMapper {

    @Mapping(source = "customer.displayUsername", target = "customerUsername")
    ReviewDto toReviewDto(Review review);

    List<ReviewDto> toReviewDtoList(List<Review> reviews);
}