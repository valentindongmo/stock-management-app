package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ArgenceRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ArgenceResponse;

import java.util.List;

public interface ArgenceService {
    List<ArgenceResponse> findAll();
    ArgenceResponse findById(Long id);
    ArgenceResponse create(ArgenceRequest request);
    ArgenceResponse update(Long id, ArgenceRequest request);
    void delete(Long id);
    List<ArgenceResponse> findByVille(String ville);
}
