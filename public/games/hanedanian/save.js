import { validateState } from "./engine.js";
import { SCHEMA_VERSION } from "./rules.js";
import { PLAYER } from "./state.js";
import { t } from "./i18n.js";

/**
 * Saves of the second edition (schema 2).
 *
 * IndexedDB owns three slots. Writing "auto" moves its valid predecessor to
 * "previous" in the same transaction, so a bad write never costs the last good
 * save. A small journal in localStorage covers a page that is closed while a
 * write is still on its way; the newer of the two wins on the next load.
 * A failed load never deletes or overwrites anything.
 *
 * The first edition of the game kept another kind of world under its own
 * database name. That database is only ever read here (oldSaves), never written.
 */
export const SAVE_FORMAT = "tariklab-hanedanian";
export const SAVE_VERSION = SCHEMA_VERSION;
export const SAVE_DB = "tariklab-hanedanian-2";
export const JOURNAL_KEY = "tariklab::hanedanian:emergency:v2";
const OLD_DB = "tariklab-hanedanian";
const STORE = "saves";
const SLOTS = ["auto", "previous", "manual"];
const MAX_SAVE_LENGTH = 4 * 1024 * 1024;
const MAX_JOURNAL_LENGTH = 1024 * 1024;

export class SaveError extends Error {
  constructor(code, message = t(`save.${code}`)) {
    super(message);
    this.name = "SaveError";
    this.code = code;
  }
}
const fail = (code) => {
  throw new SaveError(code);
};
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// Refuse what JSON would silently change (NaN, functions, class instances),
// deep nesting and prototype keys before anything is cloned or loaded.
function validateJSON(value) {
  const ancestors = new Set();
  let count = 0;
  function walk(item, depth) {
    if (++count > 400000 || depth > 64) fail("invalid");
    if (item === null || typeof item === "boolean" || typeof item === "string") return;
    if (typeof item === "number" && Number.isFinite(item)) return;
    if (typeof item !== "object" || ancestors.has(item)) fail("invalid");
    const proto = Object.getPrototypeOf(item);
    if (!Array.isArray(item) && proto !== Object.prototype && proto !== null) fail("invalid");
    if (Array.isArray(item) && Object.keys(item).length !== item.length) fail("invalid");
    ancestors.add(item);
    for (const key of Object.keys(item)) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") fail("invalid");
      walk(item[key], depth + 1);
    }
    ancestors.delete(item);
  }
  walk(value, 0);
}

function checkState(state) {
  if (!isObject(state) || !Number.isInteger(state.schemaVersion)) fail("invalid");
  if (state.schemaVersion > SAVE_VERSION) fail("future-version");
  if (state.schemaVersion !== SAVE_VERSION) fail("unsupported-version");
  if (!validateState(state).ok) fail("invalid");
}

function canonical(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
}

// CRC32 finds accidental damage. It is not a lock and not meant to be one.
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function checksum(payload) {
  let crc = 0xffffffff;
  for (const byte of new TextEncoder().encode(canonical(payload))) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return `crc32:${((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0")}`;
}

/** undefined fields do not survive JSON, so they are dropped before the checksum. */
const plain = (state) => JSON.parse(JSON.stringify(state));

export function encodeSave(state, savedAt = Date.now()) {
  if (!isObject(state)) fail("invalid");
  const clean = plain(state);
  validateJSON(clean);
  checkState(clean);
  if (!Number.isSafeInteger(savedAt) || savedAt < 0) fail("invalid");
  const envelope = { format: SAVE_FORMAT, formatVersion: SAVE_VERSION, schemaVersion: SAVE_VERSION, savedAt, state: clean };
  const raw = JSON.stringify({ ...envelope, checksum: checksum(envelope) });
  if (raw.length > MAX_SAVE_LENGTH) fail("too-large");
  return raw;
}

export function decodeSave(raw) {
  if (typeof raw !== "string" || !raw.length) fail("invalid");
  if (raw.length > MAX_SAVE_LENGTH) fail("too-large");
  let envelope;
  try {
    envelope = JSON.parse(raw);
  } catch {
    fail("corrupt");
  }
  validateJSON(envelope);
  if (!isObject(envelope) || envelope.format !== SAVE_FORMAT) fail("invalid");
  if (!Number.isInteger(envelope.formatVersion) || !Number.isInteger(envelope.schemaVersion)) fail("invalid");
  if (envelope.formatVersion > SAVE_VERSION || envelope.schemaVersion > SAVE_VERSION) fail("future-version");
  if (envelope.formatVersion !== SAVE_VERSION || envelope.schemaVersion !== SAVE_VERSION) fail("unsupported-version");
  const { checksum: stored, ...payload } = envelope;
  if (typeof stored !== "string" || stored !== checksum(payload)) fail("corrupt");
  if (!Number.isSafeInteger(envelope.savedAt) || envelope.savedAt < 0) fail("invalid");
  checkState(envelope.state);
  return { state: envelope.state, savedAt: envelope.savedAt, schemaVersion: envelope.schemaVersion };
}

function decodeRecord(record) {
  if (!record) return null;
  const decoded = decodeSave(record.raw);
  if (decoded.savedAt !== record.savedAt) fail("corrupt");
  return decoded;
}
const preserveVersion = (error) => ["future-version", "unsupported-version"].includes(error?.code);

/** Runs inside the transaction of the adapter, not before it. */
export function planSaveWrites(current, slot, record) {
  let previous = null;
  if (current) {
    try {
      decodeRecord(current);
      previous = current;
    } catch (error) {
      if (preserveVersion(error)) throw error;
    }
    if (previous && previous.savedAt >= record.savedAt) fail("stale");
  }
  return slot === "auto" && previous ? [{ ...previous, slot: "previous" }, record] : [record];
}

const databases = () => {
  try {
    return globalThis.indexedDB;
  } catch {
    return null;
  }
};

export class IndexedDBAdapter {
  constructor(indexedDB = databases()) {
    this.indexedDB = indexedDB;
    this.db = null;
    this.opening = null;
  }
  async init() {
    if (this.db) return;
    if (this.opening) return this.opening;
    if (!this.indexedDB) fail("unavailable");
    this.opening = new Promise((resolve, reject) => {
      let finished = false;
      const finish = (error, db) => {
        if (finished) {
          if (db) db.close();
          return;
        }
        finished = true;
        clearTimeout(timeout);
        if (error) reject(error);
        else {
          this.db = db;
          db.onversionchange = () => {
            db.close();
            this.db = null;
          };
          resolve();
        }
      };
      const timeout = setTimeout(() => finish(new SaveError("blocked")), 5000);
      let request;
      try {
        request = this.indexedDB.open(SAVE_DB, 1);
      } catch (error) {
        finish(error);
        return;
      }
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: "slot" });
      };
      request.onsuccess = () => finish(null, request.result);
      request.onerror = () => finish(request.error);
      request.onblocked = () => finish(new SaveError("blocked"));
    });
    try {
      await this.opening;
    } finally {
      this.opening = null;
    }
  }
  async readAll() {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(STORE, "readonly"),
        request = transaction.objectStore(STORE).getAll();
      transaction.oncomplete = () => resolve(Object.fromEntries(request.result.map((record) => [record.slot, record])));
      transaction.onerror = transaction.onabort = () => reject(transaction.error || new SaveError("storage"));
    });
  }
  async commit(slot, record) {
    await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(STORE, "readwrite"),
        store = transaction.objectStore(STORE),
        request = store.get(slot);
      let reason = null;
      request.onsuccess = () => {
        try {
          for (const write of planSaveWrites(request.result, slot, record)) store.put(write);
        } catch (error) {
          reason = error;
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve();
      transaction.onerror = transaction.onabort = () => reject(reason || transaction.error || new SaveError("storage"));
    });
  }
}

const storageDefault = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
};
function resultError(error) {
  const code = typeof error?.code === "string" ? error.code : error?.name === "QuotaExceededError" ? "quota" : "storage";
  return { ok: false, code, message: error instanceof SaveError ? error.message : t(`save.${code === "quota" ? "quota" : "storage"}`) };
}

export class SaveManager {
  constructor({ adapter = new IndexedDBAdapter(), storage = storageDefault(), now = () => Date.now() } = {}) {
    this.adapter = adapter;
    this.storage = storage;
    this.now = now;
    this.queue = Promise.resolve();
    this.lastRaw = null;
    this.timestamp = 0;
    this.info = { available: false, lastSavedAt: null, error: null, unsaved: false };
  }
  status() {
    return { ...this.info };
  }
  async init() {
    try {
      await this.adapter.init();
      this.info.available = true;
      this.info.error = null;
      return { ok: true };
    } catch (error) {
      this.info.available = false;
      return this.error(error);
    }
  }
  error(error) {
    const result = resultError(error);
    this.info.error = result.message;
    return result;
  }
  serial(operation) {
    const next = this.queue.then(operation, operation);
    this.queue = next.catch(() => {});
    return next;
  }
  snapshot(state) {
    const timestamp = Math.max(this.now(), this.timestamp + 1),
      raw = encodeSave(state, timestamp);
    this.timestamp = timestamp;
    this.lastRaw = raw;
    return { raw, savedAt: timestamp };
  }
  save(state, slot = "auto") {
    let record;
    try {
      if (!["auto", "manual"].includes(slot)) fail("invalid-slot");
      record = { ...this.snapshot(state), slot };
      this.info.unsaved = true;
    } catch (error) {
      return Promise.resolve(this.error(error));
    }
    return this.serial(async () => {
      try {
        await this.adapter.commit(slot, record);
        this.info.available = true;
        this.info.lastSavedAt = record.savedAt;
        this.info.unsaved = this.lastRaw !== record.raw;
        this.info.error = null;
        if (slot === "auto") this.clearOlderJournal(record.savedAt);
        return { ok: true, slot, savedAt: record.savedAt };
      } catch (error) {
        return this.error(error);
      }
    });
  }
  checkpoint(state) {
    try {
      const record = this.snapshot(state);
      this.info.unsaved = true;
      if (!this.storage) fail("unavailable");
      if (record.raw.length > MAX_JOURNAL_LENGTH) fail("too-large");
      const existing = this.journal();
      if (existing.error && preserveVersion(existing.error)) throw existing.error;
      if (existing.decoded && existing.decoded.savedAt >= record.savedAt) fail("stale");
      this.storage.setItem(JOURNAL_KEY, record.raw);
      return { ok: true, slot: "journal", savedAt: record.savedAt };
    } catch (error) {
      return this.error(error);
    }
  }
  journal() {
    try {
      const raw = this.storage?.getItem(JOURNAL_KEY);
      return raw ? { raw, decoded: decodeSave(raw) } : {};
    } catch (error) {
      return { error };
    }
  }
  clearOlderJournal(savedAt) {
    try {
      const journal = this.journal();
      if (journal.decoded && journal.decoded.savedAt <= savedAt) this.storage?.removeItem(JOURNAL_KEY);
    } catch {
      /* The save itself succeeded; an older journal cannot replace it. */
    }
  }
  async list() {
    await this.queue;
    const result = { auto: null, previous: null, manual: null };
    let records = {},
      storageError = null;
    const row = (slot, { state, savedAt }) => ({ slot, valid: true, savedAt, seed: state.seed, year: state.year, house: state.houses[PLAYER].name, over: !!state.result });
    try {
      records = await this.adapter.readAll();
      this.info.available = true;
    } catch (error) {
      storageError = this.error(error);
      this.info.available = false;
    }
    for (const slot of SLOTS) {
      if (!records[slot]) continue;
      try {
        result[slot] = row(slot, decodeRecord(records[slot]));
      } catch (error) {
        result[slot] = { slot, valid: false, ...resultError(error) };
      }
    }
    const journal = this.journal();
    if (journal.decoded && (!result.auto?.valid || journal.decoded.savedAt > result.auto.savedAt)) result.journal = row("journal", journal.decoded);
    return storageError ? { ...result, ...storageError } : result;
  }
  load(slot = "auto") {
    return this.serial(async () => {
      try {
        if (!SLOTS.includes(slot)) fail("invalid-slot");
        let records = {},
          storageError = null;
        try {
          records = await this.adapter.readAll();
          this.info.available = true;
        } catch (error) {
          storageError = error;
          this.info.available = false;
        }
        const journal = slot === "auto" ? this.journal() : {};
        if (journal.error && preserveVersion(journal.error)) throw journal.error;
        let selected = null,
          currentError = null;
        if (records[slot]) {
          try {
            selected = { ...decodeRecord(records[slot]), raw: records[slot].raw, slot };
          } catch (error) {
            if (preserveVersion(error)) throw error;
            currentError = error;
          }
        }
        if (!selected && slot === "auto" && records.previous) {
          try {
            selected = { ...decodeRecord(records.previous), raw: records.previous.raw, slot: "previous" };
          } catch (error) {
            if (preserveVersion(error)) throw error;
            currentError ||= error;
          }
        }
        if (journal.decoded && (!selected || journal.decoded.savedAt > selected.savedAt)) selected = { ...journal.decoded, raw: journal.raw, slot: "journal" };
        if (!selected) {
          if (currentError || storageError || journal.error) throw currentError || storageError || journal.error;
          return { ok: false, code: "empty", message: t("save.empty") };
        }
        this.lastRaw = selected.raw;
        this.timestamp = Math.max(this.timestamp, selected.savedAt);
        this.info.lastSavedAt = selected.savedAt;
        this.info.unsaved = selected.slot === "journal";
        const recovered = selected.slot !== slot,
          message = selected.slot === "previous" ? t("save.recovered-previous") : selected.slot === "journal" ? t("save.recovered-journal") : null;
        this.info.error = storageError ? resultError(storageError).message : currentError ? message : null;
        return { ok: true, state: selected.state, slot: selected.slot, savedAt: selected.savedAt, recovered, message, ...(storageError ? { warning: resultError(storageError).message } : {}) };
      } catch (error) {
        return this.error(error);
      }
    });
  }
  export(state) {
    if (state !== undefined) return encodeSave(state, Math.max(this.now(), this.timestamp));
    if (!this.lastRaw) fail("empty");
    return this.lastRaw;
  }
  async import(raw, slot = "manual") {
    try {
      const decoded = decodeSave(raw),
        result = await this.save(decoded.state, slot);
      return result.ok ? { ...result, state: decoded.state } : result;
    } catch (error) {
      return this.error(error);
    }
  }
}

/** Saves of the first edition, exactly as stored. Never creates or changes that database. */
export async function oldSaves(indexedDB = databases()) {
  try {
    if (!indexedDB?.databases) return [];
    if (!(await indexedDB.databases()).some((d) => d.name === OLD_DB)) return [];
    return await new Promise((resolve) => {
      const request = indexedDB.open(OLD_DB);
      request.onerror = request.onblocked = () => resolve([]);
      request.onupgradeneeded = () => request.transaction.abort();
      request.onsuccess = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.close();
          return resolve([]);
        }
        const all = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
        all.onsuccess = () => {
          db.close();
          resolve(all.result);
        };
        all.onerror = () => {
          db.close();
          resolve([]);
        };
      };
    });
  } catch {
    return [];
  }
}
