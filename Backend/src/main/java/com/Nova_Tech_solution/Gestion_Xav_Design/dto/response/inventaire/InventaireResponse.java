package com.Nova_Tech_solution.Gestion_Xav_Design.dto.response.inventaire;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class InventaireResponse {
    private List<VenteJourResponse> parJour;
    private List<VenteSemaineResponse> parSemaine;
    private List<VenteMoisResponse> parMois;
    private List<VenteAnneeResponse> parAnnee;
}
