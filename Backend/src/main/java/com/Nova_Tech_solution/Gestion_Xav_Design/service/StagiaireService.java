package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.StagiaireRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.StagiaireResponse;

import java.util.List;

public interface StagiaireService {
    List<StagiaireResponse> findAll();
    StagiaireResponse findById(Long id);
    StagiaireResponse create(StagiaireRequest request);
    StagiaireResponse update(Long id, StagiaireRequest request);
    void delete(Long id);
}
