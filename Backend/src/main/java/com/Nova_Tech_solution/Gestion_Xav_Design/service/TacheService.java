package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.TacheRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.TacheResponse;

import java.util.List;

public interface TacheService {
    List<TacheResponse> findAll();
    TacheResponse findById(Long id);
    TacheResponse create(TacheRequest request);
    TacheResponse update(Long id, TacheRequest request);
    void delete(Long id);
    List<TacheResponse> findByUtilisateur(Long utilisateurId);
    List<TacheResponse> findEnCours();
}
