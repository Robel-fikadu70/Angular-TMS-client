import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../service/auth.service";

export const roleGuard = (requireRole: string): CanActivateFn => {
    return () => {
        const auth = inject(AuthService);
        const router = inject(Router);

        if(auth.hasRole(requireRole)){
            return true;
        }

        return router.createUrlTree(["/unauthorized"]);
    }
}