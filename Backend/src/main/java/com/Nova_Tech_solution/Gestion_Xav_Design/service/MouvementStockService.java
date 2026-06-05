package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.MouvementStockRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.MouvementStockResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock.TypeMouvement;

import java.util.List;

public interface MouvementStockService {
    List<MouvementStockResponse> findAll();
    MouvementStockResponse findById(Long id);
    MouvementStockResponse create(MouvementStockRequest request);
    List<MouvementStockResponse> findByProduit(Long produitId);
    List<MouvementStockResponse> findByType(TypeMouvement type);
}
