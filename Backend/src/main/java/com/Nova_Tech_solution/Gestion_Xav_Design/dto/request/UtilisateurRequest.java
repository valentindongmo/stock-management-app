package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UtilisateurRequest {
    @NotBlank private String nom;
    @NotBlank private String prenom;
    private String tel;
    @Email @NotBlank private String email;
    @NotBlank private String password;
    private Long roleId;
}
