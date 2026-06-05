package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AuthRequest {
    @Email @NotBlank
    private String email;
    @NotBlank
    private String password;
}
