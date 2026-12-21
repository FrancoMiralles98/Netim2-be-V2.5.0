import type { ResetCharacterSpecialityRequest } from 'netim2-shared';

/** Acción sin parámetros; whitelist elimina cualquier propiedad enviada por el cliente. */
export class ResetCharacterSpecialityDto implements ResetCharacterSpecialityRequest {
    [key: string]: never;
}
