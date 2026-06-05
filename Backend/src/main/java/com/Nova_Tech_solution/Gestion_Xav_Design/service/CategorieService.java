package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.CategorieRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.CategorieResponse;

import java.util.List;

public interface CategorieService {
    List<CategorieResponse> findAll();
    CategorieResponse findById(Long id);
    CategorieResponse create(CategorieRequest request);
    CategorieResponse update(Long id, CategorieRequest request);
    void delete(Long id);
}
