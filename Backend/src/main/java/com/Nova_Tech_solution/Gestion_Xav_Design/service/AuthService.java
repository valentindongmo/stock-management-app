package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.AuthRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.UtilisateurRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse login(AuthRequest request);
    AuthResponse register(UtilisateurRequest request);
}
