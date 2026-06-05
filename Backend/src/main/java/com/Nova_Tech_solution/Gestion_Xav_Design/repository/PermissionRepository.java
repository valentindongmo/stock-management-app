package com.Nova_Tech_solution.Gestion_Xav_Design.repository;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.Permission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PermissionRepository extends JpaRepository<Permission, Long> {
    List<Permission> findByUtilisateurId(Long utilisateurId);
    Optional<Permission> findByUtilisateurIdAndPage(Long utilisateurId, String page);
    void deleteByUtilisateurId(Long utilisateurId);
}
