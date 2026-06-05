package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    private String token;
    private String type;
    private Long   id;
    private String nom;
    private String prenom;
    private String email;
    private String role;
    private List<PermissionResponse> permissions;
}
