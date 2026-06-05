package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.MouvementStockRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.MouvementStockResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.MouvementStockMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock.TypeMouvement;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Produit;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.MouvementStockRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.ProduitRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.MouvementStockService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MouvementStockServiceImpl implements MouvementStockService {

    private final MouvementStockRepository mouvementStockRepository;
    private final ProduitRepository produitRepository;
    private final MouvementStockMapper mouvementStockMapper;

    @Override
    @Transactional(readOnly = true)
    public List<MouvementStockResponse> findAll() {
        return mouvementStockRepository.findAll().stream()
                .map(mouvementStockMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public MouvementStockResponse findById(Long id) {
        MouvementStock mouvement = mouvementStockRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MouvementStock", "id", id));
        return mouvementStockMapper.toResponse(mouvement);
    }

    @Override
    public MouvementStockResponse create(MouvementStockRequest request) {
        Produit produit = produitRepository.findById(request.getProduitId())
                .orElseThrow(() -> new ResourceNotFoundException("Produit", "id", request.getProduitId()));

        if (request.getType() == TypeMouvement.SORTIE) {
            if (produit.getQuantiteStock() < request.getQuantite()) {
                throw new IllegalArgumentException(
                        "Stock insuffisant. Disponible: " + produit.getQuantiteStock()
                        + ", demandé: " + request.getQuantite());
            }
            produit.setQuantiteStock(produit.getQuantiteStock() - request.getQuantite());
        } else {
            produit.setQuantiteStock(produit.getQuantiteStock() + request.getQuantite());
        }

        produitRepository.save(produit);

        MouvementStock mouvement = MouvementStock.builder()
                .type(request.getType())
                .quantite(request.getQuantite())
                .motif(request.getMotif())
                .produit(produit)
                .build();

        return mouvementStockMapper.toResponse(mouvementStockRepository.save(mouvement));
    }

    @Override
    @Transactional(readOnly = true)
    public List<MouvementStockResponse> findByProduit(Long produitId) {
        return mouvementStockRepository.findByProduitId(produitId).stream()
                .map(mouvementStockMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MouvementStockResponse> findByType(TypeMouvement type) {
        return mouvementStockRepository.findByType(type).stream()
                .map(mouvementStockMapper::toResponse)
                .collect(Collectors.toList());
    }
}
