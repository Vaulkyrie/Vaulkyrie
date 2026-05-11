/* tslint:disable */
/* eslint-disable */

/**
 * Aggregate signature shares into a final Ed25519 signature.
 *
 * `message`: the raw message bytes that were signed.
 * `commitments_json`: JSON map of participant_id → commitments bytes.
 * `signature_shares_json`: JSON map of participant_id → share bytes.
 * `public_key_package_json`: JSON-serialized `PublicKeyPackage`.
 *
 * Returns JSON-serialized `AggregateResult`.
 */
export function aggregate_signature(message: Uint8Array, commitments_json: string, signature_shares_json: string, public_key_package_json: string): string;

/**
 * Run DKG round 1 for a single participant.
 *
 * `participant_id`: 1-based participant index.
 * `max_signers`: total number of participants.
 * `min_signers`: signing threshold.
 *
 * Returns JSON-serialized `DkgRound1Result`.
 */
export function dkg_round1(participant_id: number, max_signers: number, min_signers: number): string;

/**
 * Run DKG round 1 with a deterministic seed (for testing).
 */
export function dkg_round1_deterministic(participant_id: number, max_signers: number, min_signers: number, seed: Uint8Array): string;

/**
 * Run DKG round 2 for a single participant.
 *
 * `secret_package_json`: JSON-serialized secret from round 1.
 * `round1_packages_json`: JSON map of participant_id → round 1 package bytes.
 *
 * Returns JSON-serialized `DkgRound2Result`.
 */
export function dkg_round2(participant_id: number, secret_package_json: string, round1_packages_json: string): string;

/**
 * Finalize DKG for a single participant.
 *
 * `secret_package_json`: JSON-serialized round 2 secret.
 * `round1_packages_json`: JSON map of participant_id → round 1 package bytes.
 * `round2_packages_json`: JSON map of participant_id → round 2 package bytes
 *                         (only packages addressed to this participant).
 *
 * Returns JSON-serialized `DkgRound3Result`.
 */
export function dkg_round3(participant_id: number, secret_package_json: string, round1_packages_json: string, round2_packages_json: string): string;

/**
 * Run a complete 2-of-3 DKG ceremony and return the group public key.
 * Useful for testing the full flow in one call.
 */
export function run_full_dkg(min_signers: number, max_signers: number): string;

/**
 * Generate signing nonces and commitments for a participant.
 *
 * `key_package_json`: JSON-serialized `KeyPackage` from DKG round 3.
 *
 * Returns JSON-serialized `SigningRound1Result`.
 */
export function signing_round1(participant_id: number, key_package_json: string): string;

/**
 * Produce a signature share for a participant.
 *
 * `nonces_json`: JSON-serialized nonces from signing round 1.
 * `key_package_json`: JSON-serialized `KeyPackage` from DKG.
 * `message`: the raw message bytes to sign.
 * `commitments_json`: JSON map of participant_id → commitments bytes.
 *
 * Returns JSON-serialized `SigningRound2Result`.
 */
export function signing_round2(participant_id: number, nonces_json: string, key_package_json: string, message: Uint8Array, commitments_json: string): string;

/**
 * Verify an Ed25519 signature against a public key and message.
 */
export function verify_signature(public_key: Uint8Array, message: Uint8Array, signature: Uint8Array): boolean;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly aggregate_signature: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => [number, number];
    readonly dkg_round1: (a: number, b: number, c: number) => [number, number];
    readonly dkg_round1_deterministic: (a: number, b: number, c: number, d: number, e: number) => [number, number];
    readonly dkg_round2: (a: number, b: number, c: number, d: number, e: number) => [number, number];
    readonly dkg_round3: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number];
    readonly run_full_dkg: (a: number, b: number) => [number, number];
    readonly signing_round1: (a: number, b: number, c: number) => [number, number];
    readonly signing_round2: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => [number, number];
    readonly verify_signature: (a: number, b: number, c: number, d: number, e: number, f: number) => number;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
