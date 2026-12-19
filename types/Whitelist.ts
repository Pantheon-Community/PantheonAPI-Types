import { STRING } from "../spec/schemas/string";
import { validateArray } from "../spec/validators/array";
import { validateObject } from "../spec/validators/object";
import { validateString } from "../spec/validators/string";
import { DISCORD_ID, ISO_STRING, type DiscordId, type IsoString } from "./Common";
import { STEAM_ID_64, type SteamId64 } from "./SteamUser";
import type { Brand, SpecObject, SpecObjectFor } from "./Util";

function oneOf<T extends string>(values: readonly T[]): (input: unknown) => asserts input is T {
    return (input) => {
        validateString(input, 0, 64);

        if (!values.includes(input as T)) {
            throw new Error(`Must be one of: ${values.map((x) => `"${x}"`).join(", ")}.`);
        }
    };
}

/** An opaque string token identifying a whitelist case. */
export type WhitelistCaseId = Brand<string, "whitelistCaseId">;

export const WHITELIST_CASE_ID = {
    schema: {
        ...STRING(1, 64, "k3Jx9Qm2Zt7LpV4a"),
        description: "An opaque string token identifying a whitelist case.",
    },
    validate: (input) => validateString(input, 1, 64),
} as const satisfies SpecObject;

const WHITELIST_CASE_STATUSES = ["draft", "pending", "accepted", "denied", "auto_denied"] as const;

export type WhitelistCaseStatus = (typeof WHITELIST_CASE_STATUSES)[number];

export const WHITELIST_CASE_STATUS = {
    schema: {
        type: "string",
        description: "The state of a whitelist appeal case.",
        enum: [...WHITELIST_CASE_STATUSES],
        example: "pending",
    },
    validate: oneOf(WHITELIST_CASE_STATUSES),
} as const satisfies SpecObject;

const WHITELIST_START_OUTCOMES = [
    "private",
    "new_account",
    "appeal",
    "existing",
    "already_whitelisted",
    "not_flagged",
    "blocked",
] as const;

export type WhitelistStartOutcome = (typeof WHITELIST_START_OUTCOMES)[number];

export const WHITELIST_START_OUTCOME = {
    schema: {
        type: "string",
        description: "The result of attempting to start a whitelist appeal.",
        enum: [...WHITELIST_START_OUTCOMES],
        example: "appeal",
    },
    validate: oneOf(WHITELIST_START_OUTCOMES),
} as const satisfies SpecObject;

export interface WhitelistStartPayload {
    steamId: SteamId64;
}

export const WHITELIST_START_PAYLOAD = {
    schema: {
        type: "object",
        properties: {
            steamId: STEAM_ID_64.schema,
        },
        required: ["steamId"],
        additionalProperties: false,
    },
    validate(input) {
        validateObject(input, this);
    },
    subValidators: {
        steamId: STEAM_ID_64.validate,
    },
} as const satisfies SpecObjectFor<WhitelistStartPayload>;

export interface WhitelistStartResponse {
    outcome: WhitelistStartOutcome;

    caseId?: WhitelistCaseId;

    status?: WhitelistCaseStatus;
}

export const WHITELIST_START_RESPONSE = {
    schema: {
        type: "object",
        properties: {
            outcome: WHITELIST_START_OUTCOME.schema,
            caseId: WHITELIST_CASE_ID.schema,
            status: WHITELIST_CASE_STATUS.schema,
        },
        required: ["outcome"],
        additionalProperties: false,
    },
    validate(input) {
        validateObject(input, this);
    },
    subValidators: {
        outcome: WHITELIST_START_OUTCOME.validate,
        caseId: (input) => input === undefined || WHITELIST_CASE_ID.validate(input),
        status: (input) => input === undefined || WHITELIST_CASE_STATUS.validate(input),
    },
} as const satisfies SpecObjectFor<WhitelistStartResponse>;

export interface WhitelistSubmitPayload {
    reason: string;
}

export const WHITELIST_SUBMIT_PAYLOAD = {
    schema: {
        type: "object",
        properties: {
            reason: STRING(50, 1500, "I was falsely flagged because..."),
        },
        required: ["reason"],
        additionalProperties: false,
    },
    validate(input) {
        validateObject(input, this);
    },
    subValidators: {
        reason: (input) => validateString(input, 50, 1500),
    },
} as const satisfies SpecObjectFor<WhitelistSubmitPayload>;

export interface WhitelistCaseEvent {
    actorId: DiscordId;

    actorName: string;

    action: string;

    detail: string;

    createdAt: IsoString;
}

export const WHITELIST_CASE_EVENT = {
    schema: {
        type: "object",
        properties: {
            actorId: DISCORD_ID.schema,
            actorName: STRING(0, 64, "Vinny"),
            action: STRING(0, 64, "submitted"),
            detail: STRING(0, 2000, "Appeal submitted."),
            createdAt: ISO_STRING.schema,
        },
        required: ["actorId", "actorName", "action", "detail", "createdAt"],
        additionalProperties: false,
    },
    validate(input) {
        validateObject(input, this);
    },
    subValidators: {
        actorId: DISCORD_ID.validate,
        actorName: (input) => validateString(input, 0, 64),
        action: (input) => validateString(input, 0, 64),
        detail: (input) => validateString(input, 0, 2000),
        createdAt: ISO_STRING.validate,
    },
} as const satisfies SpecObjectFor<WhitelistCaseEvent>;

/** The user-facing view of a whitelist case. Never contains flag information. */
export interface WhitelistCase {
    id: WhitelistCaseId;

    status: WhitelistCaseStatus;

    discordId: DiscordId;

    discordName: string;

    steamId: SteamId64;

    steamName: string;

    /** May be `null` if the appeal has not been submitted yet. */
    reason: string | null;

    /** May be `null` if the case has not been decided by a staff member. */
    decidedById: DiscordId | null;

    /** May be `null` if the case has not been decided by a staff member. */
    decidedByName: string | null;

    /** May be `null` if the case has not been decided. */
    decidedAt: IsoString | null;

    createdAt: IsoString;

    events: WhitelistCaseEvent[];
}

export const WHITELIST_CASE = {
    schema: {
        type: "object",
        description: "The user-facing view of a whitelist case. Never contains flag information.",
        properties: {
            id: WHITELIST_CASE_ID.schema,
            status: WHITELIST_CASE_STATUS.schema,
            discordId: DISCORD_ID.schema,
            discordName: STRING(0, 64, "vinny"),
            steamId: STEAM_ID_64.schema,
            steamName: STRING(0, 64, "Vinny"),
            reason: {
                ...STRING(0, 1500, "I was falsely flagged because..."),
                nullable: true,
                description: "May be `null` if the appeal has not been submitted yet.",
            },
            decidedById: {
                ...DISCORD_ID.schema,
                nullable: true,
                description: `${DISCORD_ID.schema.description}\n\nMay be \`null\` if the case has not been decided by a staff member.`,
            },
            decidedByName: {
                ...STRING(0, 64, "Vinny"),
                nullable: true,
                description: "May be `null` if the case has not been decided by a staff member.",
            },
            decidedAt: {
                ...ISO_STRING.schema,
                nullable: true,
                description: `${ISO_STRING.schema.description}\n\nMay be \`null\` if the case has not been decided.`,
            },
            createdAt: ISO_STRING.schema,
            events: { type: "array", items: WHITELIST_CASE_EVENT.schema },
        },
        required: [
            "id",
            "status",
            "discordId",
            "discordName",
            "steamId",
            "steamName",
            "reason",
            "decidedById",
            "decidedByName",
            "decidedAt",
            "createdAt",
            "events",
        ],
        additionalProperties: false,
    },
    validate(input) {
        validateObject(input, this);
    },
    subValidators: {
        id: WHITELIST_CASE_ID.validate,
        status: WHITELIST_CASE_STATUS.validate,
        discordId: DISCORD_ID.validate,
        discordName: (input) => validateString(input, 0, 64),
        steamId: STEAM_ID_64.validate,
        steamName: (input) => validateString(input, 0, 64),
        reason: (input) => input === null || validateString(input, 0, 1500),
        decidedById: (input) => input === null || DISCORD_ID.validate(input),
        decidedByName: (input) => input === null || validateString(input, 0, 64),
        decidedAt: (input) => input === null || ISO_STRING.validate(input),
        createdAt: ISO_STRING.validate,
        events: (input) =>
            validateArray(
                input,
                0,
                Number.MAX_SAFE_INTEGER,
                WHITELIST_CASE_EVENT.validate.bind(WHITELIST_CASE_EVENT),
            ),
    },
} as const satisfies SpecObjectFor<WhitelistCase>;

/** The staff view of a whitelist case. Includes flag information that users must never see. */
export interface WhitelistCaseStaff extends WhitelistCase {
    flagScore: number;

    flagReasons: string[];
}

export const WHITELIST_CASE_STAFF = {
    schema: {
        ...WHITELIST_CASE.schema,
        description:
            "The staff view of a whitelist case. Includes flag information that users must never see.",
        properties: {
            ...WHITELIST_CASE.schema.properties,
            flagScore: { type: "number", example: 42 },
            flagReasons: { type: "array", items: STRING(0, 256, "Account created recently") },
        },
        required: [...WHITELIST_CASE.schema.required, "flagScore", "flagReasons"],
        additionalProperties: false,
    },
    validate(input) {
        validateObject(input, this);
    },
    subValidators: {
        ...WHITELIST_CASE.subValidators,
        flagScore: (input) => {
            if (typeof input !== "number" || !Number.isFinite(input)) {
                throw new Error("Must be a finite number.");
            }
        },
        flagReasons: (input) =>
            validateArray(input, 0, Number.MAX_SAFE_INTEGER, (item) =>
                validateString(item, 0, 256),
            ),
    },
} as const satisfies SpecObjectFor<WhitelistCaseStaff>;

const WHITELIST_ADMIN_LIST_STATUSES = ["pending", "denied", "accepted"] as const;

export interface WhitelistAdminListQuery {
    status?: (typeof WHITELIST_ADMIN_LIST_STATUSES)[number];
}

export const WHITELIST_ADMIN_LIST_QUERY = {
    schema: {
        type: "object",
        properties: {
            status: {
                type: "string",
                description: "Only list cases with this status.",
                enum: [...WHITELIST_ADMIN_LIST_STATUSES],
                example: "pending",
            },
        },
        required: [],
        additionalProperties: false,
    },
    validate(input) {
        validateObject(input, this);
    },
    subValidators: {
        status: (input) => input === undefined || oneOf(WHITELIST_ADMIN_LIST_STATUSES)(input),
    },
} as const satisfies SpecObjectFor<WhitelistAdminListQuery>;

const WHITELIST_DECISIONS = ["accept", "deny"] as const;

export type WhitelistDecision = (typeof WHITELIST_DECISIONS)[number];

export interface WhitelistDecidePayload {
    decision: WhitelistDecision;
}

export const WHITELIST_DECIDE_PAYLOAD = {
    schema: {
        type: "object",
        properties: {
            decision: {
                type: "string",
                enum: [...WHITELIST_DECISIONS],
                example: "accept",
            },
        },
        required: ["decision"],
        additionalProperties: false,
    },
    validate(input) {
        validateObject(input, this);
    },
    subValidators: {
        decision: oneOf(WHITELIST_DECISIONS),
    },
} as const satisfies SpecObjectFor<WhitelistDecidePayload>;
