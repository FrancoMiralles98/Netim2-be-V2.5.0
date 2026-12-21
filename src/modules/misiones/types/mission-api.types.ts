import type {
    MissionActionResponse, ResolvedRaceEquipmentReward,
    MissionListEntry as SharedMissionListEntry,
    MissionListResponse as SharedMissionListResponse,
    AcceptMissionResponse as SharedAcceptMissionResponse,
} from 'netim2-shared';

export type {
    CatalogMission, MissionProgressResponse, AcceptMissionRequest, MissionAttemptRequest,
    ClaimMissionRequest, ClaimMissionResponse, RemoveFailedMissionRequest, RemoveFailedMissionResponse,
} from 'netim2-shared';

/** El API base compartido aún no incorpora la vista previa resuelta ni el sobre de entregas. */
export type MissionListEntry = SharedMissionListEntry & {
    resolvedRaceEquipmentRewards?: readonly ResolvedRaceEquipmentReward[];
};

export type MissionListResponse = MissionActionResponse<Omit<SharedMissionListResponse, 'available' | 'active'> & {
    available: MissionListEntry[];
    active: MissionListEntry[];
}>;

export type AcceptMissionResponse = MissionActionResponse<Omit<SharedAcceptMissionResponse, 'mission'> & { mission: MissionListEntry }>;
