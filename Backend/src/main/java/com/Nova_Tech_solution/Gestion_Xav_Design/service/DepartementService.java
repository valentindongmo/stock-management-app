package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.DepartementRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.DepartementResponse;

import java.util.List;

public interface DepartementService {
    List<DepartementResponse> findAll();
    DepartementResponse findById(Long id);
    DepartementResponse create(DepartementRequest request);
    DepartementResponse update(Long id, DepartementRequest request);
    void delete(Long id);
}
