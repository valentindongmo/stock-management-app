package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.PermissionRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.PermissionResponse;

import java.util.List;

public interface PermissionService {
    List<PermissionResponse> getByUtilisateur(Long utilisateurId);
    List<PermissionResponse> saveAll(Long utilisateurId, PermissionRequest request);
}
