package com.Nova_Tech_solution.Gestion_Xav_Design.repository;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.Facture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface FactureRepository extends JpaRepository<Facture, Long> {
    Optional<Facture> findByNumero(String numero);
    List<Facture> findByClientId(Long clientId);
    List<Facture> findByStatut(Facture.StatutFacture statut);
    List<Facture> findByDateBetween(LocalDate debut, LocalDate fin);

    @Query("SELECT COALESCE(SUM(f.montant), 0) FROM Facture f WHERE f.statut = 'PAYEE'")
    BigDecimal totalChiffreAffaires();

    @Query("SELECT COALESCE(SUM(f.montant), 0) FROM Facture f WHERE f.statut = 'PAYEE' AND f.date >= :debut")
    BigDecimal chiffreAffairesDepuis(LocalDate debut);

    @Query("SELECT COUNT(f) FROM Facture f WHERE f.statut = 'EN_ATTENTE'")
    Long countFacturesEnAttente();
}
