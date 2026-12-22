package com.nexevent.mapper;

import com.nexevent.dto.AdminUserDetailDto;
import com.nexevent.dto.RegisterUserRequest;
import com.nexevent.dto.UserDto;
import com.nexevent.entities.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(source = "displayUsername", target = "username")
    UserDto toUserDto(User user);

    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "address", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "hostedEvents", ignore = true)
    @Mapping(target = "orders", ignore = true)
    @Mapping(target = "reviews", ignore = true)
    @Mapping(target = "notifications", ignore = true)
    User toUser(RegisterUserRequest request);

    @Mapping(source = "displayUsername", target = "username")
    AdminUserDetailDto toAdminUserDetailDto(User user);

    List<AdminUserDetailDto> toAdminUserDetailDtoList(List<User> users);
}
