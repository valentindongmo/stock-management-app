package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.ProduitRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.ProduitResponse;

import java.util.List;

public interface ProduitService {
    List<ProduitResponse> findAll();
    ProduitResponse findById(Long id);
    ProduitResponse create(ProduitRequest request);
    ProduitResponse update(Long id, ProduitRequest request);
    void delete(Long id);
    List<ProduitResponse> findByCategorie(Long categorieId);
    List<ProduitResponse> findByFournisseur(Long fournisseurId);
    List<ProduitResponse> findByAgence(Long agenceId);
    List<ProduitResponse> findStockFaible(Integer seuil);
    List<ProduitResponse> search(String type);
}
