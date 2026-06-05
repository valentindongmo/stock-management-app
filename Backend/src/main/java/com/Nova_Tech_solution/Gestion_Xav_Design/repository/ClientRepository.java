package com.Nova_Tech_solution.Gestion_Xav_Design.repository;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {
    List<Client> findByNomContainingIgnoreCase(String nom);
    List<Client> findByUtilisateurId(Long utilisateurId);
}
