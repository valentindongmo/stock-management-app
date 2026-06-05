package com.Nova_Tech_solution.Gestion_Xav_Design.service.impl;

import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.MouvementStockResponse;
import com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire.*;
import com.Nova_Tech_solution.Gestion_Xav_Design.mapper.MouvementStockMapper;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.LigneFactureRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.repository.MouvementStockRepository;
import com.Nova_Tech_solution.Gestion_Xav_Design.service.InventaireService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDate;
// java.sql.Date kept for toLocalDate() fallback on older JDBC drivers
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InventaireServiceImpl implements InventaireService {

    private static final String[] MOIS_FR = {
        "", "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
        "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    };

    private final LigneFactureRepository  ligneFactureRepository;
    private final MouvementStockRepository mouvementStockRepository;
    private final MouvementStockMapper     mouvementStockMapper;

    @Override
    public InventaireResponse getInventaireComplet() {
        return InventaireResponse.builder()
                .parJour(getVentesParJour())
                .parSemaine(getVentesParSemaine())
                .parMois(getVentesParMois())
                .parAnnee(getVentesParAnnee())
                .build();
    }

    @Override
    public List<VenteJourResponse> getVentesParJour() {
        return ligneFactureRepository.statsVentesParJour()
                .stream()
                .map(this::toVenteJour)
                .collect(Collectors.toList());
    }

    @Override
    public List<VenteJourResponse> getVentesParJourPeriode(LocalDate debut, LocalDate fin) {
        return ligneFactureRepository.statsVentesParJourPeriode(debut, fin)
                .stream()
                .map(this::toVenteJour)
                .collect(Collectors.toList());
    }

    @Override
    public List<VenteSemaineResponse> getVentesParSemaine() {
        return ligneFactureRepository.statsVentesParSemaine()
                .stream()
                .map(this::toVenteSemaine)
                .collect(Collectors.toList());
    }

    @Override
    public List<VenteMoisResponse> getVentesParMois() {
        return ligneFactureRepository.statsVentesParMois()
                .stream()
                .map(this::toVenteMois)
                .collect(Collectors.toList());
    }

    @Override
    public List<VenteAnneeResponse> getVentesParAnnee() {
        return ligneFactureRepository.statsVentesParAnnee()
                .stream()
                .map(this::toVenteAnnee)
                .collect(Collectors.toList());
    }

    // ── Stock par produit ─────────────────────────────────────────────────────
    @Override
    public List<StockProduitResponse> getStockParProduit() {
        return mouvementStockRepository.statsStockParProduit()
                .stream()
                .map(row -> {
                    Long   produitId      = toLong(row[0]);
                    String produitType    = (String) row[1];
                    String format        = row[2] != null ? (String) row[2] : null;
                    String grammage      = row[3] != null ? (String) row[3] : null;
                    BigDecimal prixUnit  = toBigDecimal(row[4]);
                    Integer stockActuel  = row[5] != null ? ((Number) row[5]).intValue() : 0;
                    long stockInitial    = toLong(row[6]);
                    long qteVendue       = toLong(row[7]);
                    BigDecimal montant   = toBigDecimal(row[8]);

                    List<MouvementStockResponse> mouvements = mouvementStockRepository
                            .findByProduitIdOrderByDateDesc(produitId)
                            .stream().map(mouvementStockMapper::toResponse).collect(Collectors.toList());

                    return StockProduitResponse.builder()
                            .produitId(produitId).produitType(produitType)
                            .format(format).grammage(grammage).prixUnitaire(prixUnit)
                            .stockActuel(stockActuel).stockInitial(stockInitial)
                            .quantiteVendue(qteVendue).montantVentes(montant)
                            .mouvements(mouvements)
                            .build();
                })
                .collect(Collectors.toList());
    }

    // ── Mouvements d'un produit avec filtre date optionnel ────────────────────
    @Override
    public List<MouvementStockResponse> getMouvementsProduit(Long produitId, LocalDate debut, LocalDate fin) {
        List<?> mouvements = (debut != null && fin != null)
                ? mouvementStockRepository.findByProduitIdAndDateBetween(
                        produitId,
                        debut.atStartOfDay(),
                        fin.atTime(LocalTime.MAX))
                : mouvementStockRepository.findByProduitIdOrderByDateDesc(produitId);

        return mouvements.stream()
                .map(m -> mouvementStockMapper.toResponse(
                        (com.Nova_Tech_solution.Gestion_Xav_Design.model.MouvementStock) m))
                .collect(Collectors.toList());
    }

    // ---------- mappers Object[] → DTO ----------

    private LocalDate toLocalDate(Object o) {
        if (o instanceof LocalDate ld) return ld;
        if (o instanceof Date d) return d.toLocalDate();
        return LocalDate.now();
    }

    private VenteJourResponse toVenteJour(Object[] row) {
        // row: [date, nb_produits, nb_factures, montant_total]
        return VenteJourResponse.builder()
                .date(toLocalDate(row[0]))
                .nbProduitsVendus(toLong(row[1]))
                .nbFactures(toLong(row[2]))
                .montantTotal(toBigDecimal(row[3]))
                .build();
    }

    private VenteSemaineResponse toVenteSemaine(Object[] row) {
        // row: [annee, semaine, debut_semaine, nb_produits, montant_total]
        LocalDate debutSemaine = toLocalDate(row[2]);
        return VenteSemaineResponse.builder()
                .annee(toInt(row[0]))
                .semaine(toInt(row[1]))
                .debutSemaine(debutSemaine)
                .nbProduitsVendus(toLong(row[3]))
                .montantTotal(toBigDecimal(row[4]))
                .build();
    }

    private VenteMoisResponse toVenteMois(Object[] row) {
        // row: [annee, mois, nb_produits, montant_total]
        int mois = toInt(row[1]);
        return VenteMoisResponse.builder()
                .annee(toInt(row[0]))
                .mois(mois)
                .nomMois(mois >= 1 && mois <= 12 ? MOIS_FR[mois] : "?")
                .nbProduitsVendus(toLong(row[2]))
                .montantTotal(toBigDecimal(row[3]))
                .build();
    }

    private VenteAnneeResponse toVenteAnnee(Object[] row) {
        // row: [annee, nb_produits, nb_factures, montant_total]
        return VenteAnneeResponse.builder()
                .annee(toInt(row[0]))
                .nbProduitsVendus(toLong(row[1]))
                .nbFactures(toLong(row[2]))
                .montantTotal(toBigDecimal(row[3]))
                .build();
    }

    // ---------- helpers de conversion ----------

    private int toInt(Object o) {
        if (o instanceof Number n) return n.intValue();
        return 0;
    }

    private long toLong(Object o) {
        if (o instanceof Number n) return n.longValue();
        return 0L;
    }

    private BigDecimal toBigDecimal(Object o) {
        if (o instanceof BigDecimal bd) return bd;
        if (o instanceof Number n) return BigDecimal.valueOf(n.doubleValue());
        return BigDecimal.ZERO;
    }
}
