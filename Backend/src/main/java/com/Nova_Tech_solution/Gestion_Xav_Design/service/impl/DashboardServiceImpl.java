package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.DashboardStatsResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Facture;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.*;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final ProduitRepository produitRepository;
    private final ClientRepository clientRepository;
    private final FournisseurRepository fournisseurRepository;
    private final FactureRepository factureRepository;
    private final TacheRepository tacheRepository;
    private final StagiaireRepository stagiaireRepository;

    @Override
    public DashboardStatsResponse getStats() {
        BigDecimal chiffreAffaires = factureRepository.totalChiffreAffaires();

        List<Map<String, Object>> facturesRecentes = factureRepository.findAll().stream()
                .sorted((a, b) -> b.getDate().compareTo(a.getDate()))
                .limit(5)
                .map(f -> Map.<String, Object>of(
                        "id", f.getId(),
                        "numero", f.getNumero(),
                        "date", f.getDate().toString(),
                        "statut", f.getStatut().name(),
                        "montant", f.getMontant(),
                        "clientNom", f.getClient().getNom()
                ))
                .collect(Collectors.toList());

        List<Map<String, Object>> topProduits = produitRepository.findAll().stream()
                .sorted((a, b) -> b.getQuantiteStock().compareTo(a.getQuantiteStock()))
                .limit(5)
                .map(p -> Map.<String, Object>of(
                        "id", p.getId(),
                        "type", p.getType(),
                        "quantiteStock", p.getQuantiteStock(),
                        "prixUnitaire", p.getPrixUnitaire()
                ))
                .collect(Collectors.toList());

        return DashboardStatsResponse.builder()
                .totalProduits(produitRepository.count())
                .totalClients(clientRepository.count())
                .totalFournisseurs(fournisseurRepository.count())
                .chiffreAffaires(chiffreAffaires != null ? chiffreAffaires : BigDecimal.ZERO)
                .facturesEnAttente(factureRepository.countFacturesEnAttente())
                .stockFaible(produitRepository.countStockFaible())
                .totalTaches(tacheRepository.count())
                .totalStagaires(stagiaireRepository.count())
                .facturesRecentes(facturesRecentes)
                .topProduits(topProduits)
                .mouvementsMensuels(List.of())
                .build();
    }
}
