package com.nexevent.dto;

import com.nexevent.enums.Role;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateUserRoleRequest {

    @NotNull(message = "Role cannot be null.")
    private Role role;
}
