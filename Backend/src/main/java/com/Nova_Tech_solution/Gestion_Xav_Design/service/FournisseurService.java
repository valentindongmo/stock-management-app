package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.FournisseurRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.FournisseurResponse;

import java.util.List;

public interface FournisseurService {
    List<FournisseurResponse> findAll();
    FournisseurResponse findById(Long id);
    FournisseurResponse create(FournisseurRequest request);
    FournisseurResponse update(Long id, FournisseurRequest request);
    void delete(Long id);
    List<FournisseurResponse> search(String raisonSociale);
}
