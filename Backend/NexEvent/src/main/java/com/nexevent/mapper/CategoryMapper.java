package com.nexevent.mapper;

import com.nexevent.dto.CategoryDto;
import com.nexevent.dto.CreateCategoryRequest;
import com.nexevent.entities.Category;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CategoryMapper {

    @Mapping(target = "categoryId", ignore = true)
    @Mapping(target = "eventCategories", ignore = true)
    Category toCategory(CreateCategoryRequest request);

    CategoryDto toCategoryDto(Category category);

    List<CategoryDto> toCategoryDtoList(List<Category> categories);
}