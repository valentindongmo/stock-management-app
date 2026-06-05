package com.Nova_Tech_solution.Gestion_Xav_Design.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "permissions", uniqueConstraints = @UniqueConstraint(columnNames = {"utilisateur_id", "page"}))
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Permission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utilisateur_id", nullable = false)
    private Utilisateur utilisateur;

    @Column(nullable = false)
    private String page;

    @Builder.Default private boolean peutVoir      = true;
    @Builder.Default private boolean peutCreer     = false;
    @Builder.Default private boolean peutModifier  = false;
    @Builder.Default private boolean peutSupprimer = false;
}
