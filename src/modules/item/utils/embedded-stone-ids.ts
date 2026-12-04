import { createHash } from 'node:crypto';
import type { EquipType } from 'netim2-shared';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const UUID_URL_NAMESPACE = Buffer.from('6ba7b8119dad11d180b400c04fd430c8', 'hex');

/** Completa IDs antiguos con UUID v5 estables hasta que se persista el equipo, sin mutarlo. */
export function withEmbeddedStoneIds<T extends EquipType>(item: T): T {
    const ownerId = 'id' in item ? String(item.id) : String(item.idItem);
    const seen = new Set<string>();
    const piedras = (item.piedras ?? []).map((stone, index) => {
        let id = stone.id;
        if (typeof id !== 'string' || !UUID_PATTERN.test(id) || seen.has(id.toLowerCase())) {
            const bytes = createHash('sha1').update(UUID_URL_NAMESPACE)
                .update(`netim2:embedded-stone:${ownerId}:${index}:${stone.idItem}`).digest().subarray(0, 16);
            bytes[6] = (bytes[6] & 0x0f) | 0x50;
            bytes[8] = (bytes[8] & 0x3f) | 0x80;
            const hex = bytes.toString('hex');
            id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
        }
        seen.add(id.toLowerCase());
        return { ...stone, id };
    });
    return { ...item, piedras };
}
