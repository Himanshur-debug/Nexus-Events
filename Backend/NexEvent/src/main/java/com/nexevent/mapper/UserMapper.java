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

    UserDto toUserDto(User user);

    @Mapping(target = "passwordHash", ignore = true)
    User toUser(RegisterUserRequest request);

    AdminUserDetailDto toAdminUserDetailDto(User user);

    List<AdminUserDetailDto> toAdminUserDetailDtoList(List<User> users);
}
