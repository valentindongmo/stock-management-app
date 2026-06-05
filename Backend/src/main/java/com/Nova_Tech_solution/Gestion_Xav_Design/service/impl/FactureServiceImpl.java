package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.request.FactureRequest;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.FactureResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.exception.ResourceNotFoundException;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.FactureMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Client;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Facture;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Facture.StatutFacture;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.LigneFacture;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock.TypeMouvement;
import com.Nova_Tech_solution.Gestion_Xav_Design.model.Produit;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.ClientRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.FactureRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.LigneFactureRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.MouvementStockRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.ProduitRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.FactureService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class FactureServiceImpl implements FactureService {

    private final FactureRepository         factureRepository;
    private final ClientRepository          clientRepository;
    private final ProduitRepository         produitRepository;
    private final LigneFactureRepository    ligneFactureRepository;
    private final MouvementStockRepository  mouvementStockRepository;
    private final FactureMapper             factureMapper;

    // ── Clé de mouvement utilisée pour l'idempotence ──────────────────────────
    private String motifVente(String numero)     { return "Vente – Facture " + numero; }
    private String motifAnnulation(String numero){ return "Annulation – Facture " + numero; }

    @Override @Transactional(readOnly = true)
    public List<FactureResponse> findAll() {
        return factureRepository.findAll().stream().map(factureMapper::toResponse).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public FactureResponse findById(Long id) {
        return factureMapper.toResponse(factureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facture", "id", id)));
    }

    // ── Création : enregistre la facture et ses lignes SANS toucher au stock ──
    @Override
    public FactureResponse create(FactureRequest request) {
        Client client = clientRepository.findById(request.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", request.getClientId()));

        String numero = genererNumero();
        Facture facture = Facture.builder()
                .numero(numero).client(client)
                .modePaiement(request.getModePaiement())
                .montant(BigDecimal.ZERO)
                .build();
        facture = factureRepository.save(facture);

        List<LigneFacture> lignes = new ArrayList<>();
        BigDecimal montantTotal   = BigDecimal.ZERO;

        for (FactureRequest.LigneFactureRequest ligneReq : request.getLignes()) {
            Produit produit = produitRepository.findById(ligneReq.getProduitId())
                    .orElseThrow(() -> new ResourceNotFoundException("Produit", "id", ligneReq.getProduitId()));

            // Prix appliqué : custom si fourni et >= prix fixe, sinon prix fixe
            BigDecimal prixFixe   = produit.getPrixUnitaire();
            BigDecimal prixCustom = ligneReq.getPrixUnitaireCustom();
            BigDecimal prixApplique;
            if (prixCustom != null) {
                if (prixCustom.compareTo(prixFixe) < 0) {
                    throw new IllegalArgumentException(
                            "Le prix de vente (" + prixCustom + ") ne peut pas être inférieur "
                            + "au prix fixe de « " + produit.getType() + " » (" + prixFixe + ").");
                }
                prixApplique = prixCustom;
            } else {
                prixApplique = prixFixe;
            }

            LigneFacture ligne = LigneFacture.builder()
                    .facture(facture).produit(produit)
                    .quantite(ligneReq.getQuantite())
                    .prixUnitaire(prixApplique)
                    .montant(prixApplique.multiply(BigDecimal.valueOf(ligneReq.getQuantite())))
                    .build();

            lignes.add(ligneFactureRepository.save(ligne));
            montantTotal = montantTotal.add(ligne.getMontant());
        }

        facture.setMontant(montantTotal);
        facture.setLignesFacture(lignes);
        return factureMapper.toResponse(factureRepository.save(facture));
    }

    // ── Modification : met à jour client, mode paiement, lignes ──────────────
    @Override
    public FactureResponse update(Long id, FactureRequest request) {
        Facture facture = factureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facture", "id", id));

        Client client = clientRepository.findById(request.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", request.getClientId()));
        facture.setClient(client);
        facture.setModePaiement(request.getModePaiement());

        // Supprimer les anciennes lignes
        ligneFactureRepository.deleteAll(facture.getLignesFacture());

        // Recréer les nouvelles lignes
        List<LigneFacture> lignes = new ArrayList<>();
        BigDecimal montantTotal   = BigDecimal.ZERO;

        for (FactureRequest.LigneFactureRequest ligneReq : request.getLignes()) {
            Produit produit = produitRepository.findById(ligneReq.getProduitId())
                    .orElseThrow(() -> new ResourceNotFoundException("Produit", "id", ligneReq.getProduitId()));

            BigDecimal prixFixe   = produit.getPrixUnitaire();
            BigDecimal prixCustom = ligneReq.getPrixUnitaireCustom();
            BigDecimal prixApplique;
            if (prixCustom != null) {
                if (prixCustom.compareTo(prixFixe) < 0)
                    throw new IllegalArgumentException(
                            "Prix inférieur au prix fixe de « " + produit.getType() + " » (" + prixFixe + ").");
                prixApplique = prixCustom;
            } else {
                prixApplique = prixFixe;
            }

            LigneFacture ligne = LigneFacture.builder()
                    .facture(facture).produit(produit)
                    .quantite(ligneReq.getQuantite())
                    .prixUnitaire(prixApplique)
                    .montant(prixApplique.multiply(BigDecimal.valueOf(ligneReq.getQuantite())))
                    .build();

            lignes.add(ligneFactureRepository.save(ligne));
            montantTotal = montantTotal.add(ligne.getMontant());
        }

        facture.setMontant(montantTotal);
        facture.setLignesFacture(lignes);
        return factureMapper.toResponse(factureRepository.save(facture));
    }

    // ── Impression : SORTIE stock + déduction (idempotent — sans double-déduction) ──
    @Override
    public FactureResponse confirmerImpression(Long id) {
        Facture facture = factureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facture", "id", id));

        // Déjà imprimée → ne rien faire (idempotent)
        if (mouvementStockRepository.existsByMotifContaining(motifVente(facture.getNumero()))) {
            return factureMapper.toResponse(facture);
        }

        for (LigneFacture ligne : facture.getLignesFacture()) {
            Produit produit = ligne.getProduit();

            if (produit.getQuantiteStock() < ligne.getQuantite()) {
                throw new IllegalArgumentException(
                        "Stock insuffisant pour « " + produit.getType() + " ». "
                        + "Disponible : " + produit.getQuantiteStock()
                        + ", demandé : " + ligne.getQuantite());
            }

            produit.setQuantiteStock(produit.getQuantiteStock() - ligne.getQuantite());
            produitRepository.save(produit);

            mouvementStockRepository.save(MouvementStock.builder()
                    .type(TypeMouvement.SORTIE)
                    .quantite(ligne.getQuantite())
                    .motif(motifVente(facture.getNumero()))
                    .produit(produit)
                    .build());
        }

        // ── Passer automatiquement à PAYEE si encore EN_ATTENTE ──
        if (facture.getStatut() == StatutFacture.EN_ATTENTE) {
            facture.setStatut(StatutFacture.PAYEE);
            facture = factureRepository.save(facture);
        }

        return factureMapper.toResponse(facture);
    }

    // ── Changement de statut : annulation → restitution du stock ─────────────
    @Override
    public FactureResponse updateStatut(Long id, StatutFacture statut) {
        Facture facture = factureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facture", "id", id));

        StatutFacture ancienStatut = facture.getStatut();
        facture.setStatut(statut);
        facture = factureRepository.save(facture);

        // Annulation ET la vente avait bien été confirmée (mouvements SORTIE existent)
        if (statut == StatutFacture.ANNULEE
                && ancienStatut != StatutFacture.ANNULEE
                && mouvementStockRepository.existsByMotifContaining(motifVente(facture.getNumero()))
                && !mouvementStockRepository.existsByMotifContaining(motifAnnulation(facture.getNumero()))) {

            for (LigneFacture ligne : facture.getLignesFacture()) {
                Produit produit = ligne.getProduit();
                produit.setQuantiteStock(produit.getQuantiteStock() + ligne.getQuantite());
                produitRepository.save(produit);

                mouvementStockRepository.save(MouvementStock.builder()
                        .type(TypeMouvement.ENTREE)
                        .quantite(ligne.getQuantite())
                        .motif(motifAnnulation(facture.getNumero()))
                        .produit(produit)
                        .build());
            }
        }

        return factureMapper.toResponse(facture);
    }

    @Override
    public void delete(Long id) {
        if (!factureRepository.existsById(id)) throw new ResourceNotFoundException("Facture", "id", id);
        factureRepository.deleteById(id);
    }

    @Override @Transactional(readOnly = true)
    public List<FactureResponse> findByClient(Long clientId) {
        return factureRepository.findByClientId(clientId).stream().map(factureMapper::toResponse).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public List<FactureResponse> findByStatut(StatutFacture statut) {
        return factureRepository.findByStatut(statut).stream().map(factureMapper::toResponse).collect(Collectors.toList());
    }

    @Override @Transactional(readOnly = true)
    public List<FactureResponse> findByPeriode(LocalDate debut, LocalDate fin) {
        return factureRepository.findByDateBetween(debut, fin).stream().map(factureMapper::toResponse).collect(Collectors.toList());
    }

    private String genererNumero() {
        String prefixe = "FAC-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM")) + "-";
        long count = factureRepository.count() + 1;
        return prefixe + String.format("%04d", count);
    }
}
