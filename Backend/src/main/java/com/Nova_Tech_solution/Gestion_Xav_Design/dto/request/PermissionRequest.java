package com.Nova_Tech_solution.Gestion_Xav_Design.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class PermissionRequest {
    private List<PagePermission> permissions;

    @Data
    public static class PagePermission {
        private String  page;
        private boolean peutVoir;
        private boolean peutCreer;
        private boolean peutModifier;
        private boolean peutSupprimer;
    }
}
