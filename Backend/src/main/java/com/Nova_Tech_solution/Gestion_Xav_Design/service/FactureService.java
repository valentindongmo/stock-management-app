package com.Nova_Tech_solution.Gestion_Xav_Design.service;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.FactureRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.FactureResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Facture.StatutFacture;

import java.time.LocalDate;
import java.util.List;

public interface FactureService {
    List<FactureResponse> findAll();
    FactureResponse findById(Long id);
    FactureResponse create(FactureRequest request);
    FactureResponse updateStatut(Long id, StatutFacture statut);
    void delete(Long id);
    List<FactureResponse> findByClient(Long clientId);
    List<FactureResponse> findByStatut(StatutFacture statut);
    List<FactureResponse> findByPeriode(LocalDate debut, LocalDate fin);
    FactureResponse update(Long id, FactureRequest request);
    FactureResponse confirmerImpression(Long id);
}
