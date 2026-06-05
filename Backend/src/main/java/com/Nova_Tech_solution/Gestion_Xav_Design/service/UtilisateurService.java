package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.UtilisateurRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.UtilisateurResponse;

import java.util.List;

public interface UtilisateurService {
    List<UtilisateurResponse> findAll();
    UtilisateurResponse findById(Long id);
    UtilisateurResponse create(UtilisateurRequest request);
    UtilisateurResponse update(Long id, UtilisateurRequest request);
    void delete(Long id);
}
