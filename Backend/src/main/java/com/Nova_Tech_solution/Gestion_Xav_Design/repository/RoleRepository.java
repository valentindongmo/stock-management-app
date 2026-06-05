package com.Nova_Tech_solution.Gestion_Xav_Design.repository;

import com.Nova_Tech_solution.Gestion_Xav_Design.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByNom(String nom);
    boolean existsByNom(String nom);
}
