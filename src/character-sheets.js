export function emptySheet(system) {
  return Object.fromEntries(
    system.sheet.groups.flatMap((g) =>
      g.fields.map((f) => [
        f.id,
        g.kind === "rating" || g.kind === "number" ? 0 : "",
      ]),
    ),
  );
}
function isValidSheetValues(system, values) {
  if (!values || typeof values !== "object" || Array.isArray(values))
    return false;
  return system.sheet.groups.every((g) =>
    g.fields.every((f) =>
      g.kind === "rating" || g.kind === "number"
        ? Number.isInteger(values[f.id]) &&
          values[f.id] >= 0 &&
          values[f.id] <= f.max
        : typeof values[f.id] === "string" &&
          values[f.id].length <= (g.kind === "notes" ? 20000 : 500),
    ),
  );
}

const format = "arquivo-trevas-sheet-v1";
export const blankBook = () => ({ active: 0, sheets: [] });

function restoreValues(system, values) {
  if (values && typeof values === "object" && !Array.isArray(values)) {
    // Retain unknown legacy fields so that an export is still lossless.
    const merged = { ...emptySheet(system), ...values };
    if (isValidSheetValues(system, merged)) return merged;
  }
  throw Error("Dados de ficha inválidos.");
}

export function importValues(system, data) {
  if (
    data?.format !== format ||
    data.systemId !== system.id ||
    data.edition !== system.editionLabel
  )
    throw Error("Formato inválido ou ficha de outro sistema ou edição.");
  return restoreValues(system, data.values);
}

export function exportValues(system, values) {
  return { format, systemId: system.id, edition: system.editionLabel, values };
}

export function sheetNames(sheets) {
  const names = sheets.map(
    (sheet) => sheet["identidade-nome"].trim() || "Sem nome",
  );
  return names.map((name, i) =>
    names.indexOf(name) === names.lastIndexOf(name)
      ? name
      : `${name} · ficha ${i + 1}`,
  );
}

export function addSheet(book, values) {
  return { active: book.sheets.length, sheets: [...book.sheets, values] };
}

export function replaceActive(book, values) {
  const sheets = [...book.sheets];
  sheets[book.active] = values;
  return { ...book, sheets };
}

export function deleteActive(book) {
  const sheets = book.sheets.filter((_, i) => i !== book.active);
  return {
    active: Math.max(0, Math.min(book.active, sheets.length - 1)),
    sheets,
  };
}

// Open once per system. Only migrate the old single sheet on a successful save.
export function openSheets(system, storage) {
  const key = `arquivo-trevas-sheets-v2-${system.id}`;
  const legacyKey = `${format}-${system.id}`;
  let snapshot = storage.getItem(key);
  let legacy = storage.getItem(legacyKey);
  const migrate = snapshot === null && legacy !== null;
  let book = blankBook();
  if (snapshot !== null) {
    const { active, sheets } = JSON.parse(snapshot);
    if (
      !Array.isArray(sheets) ||
      !Number.isInteger(active) ||
      active < 0 ||
      active >= Math.max(1, sheets.length)
    )
      throw Error("Lista de fichas inválida.");
    book = {
      active,
      sheets: sheets.map((values) => restoreValues(system, values)),
    };
  } else if (legacy !== null) {
    book = addSheet(book, restoreValues(system, JSON.parse(legacy)));
  }
  return {
    book,
    save(next) {
      // A stale tab must not overwrite another tab's characters.
      if (
        storage.getItem(key) !== snapshot ||
        storage.getItem(legacyKey) !== legacy
      )
        throw Error(
          "As fichas foram alteradas em outra aba. Exporte a ficha atual antes de recarregar.",
        );
      const data = JSON.stringify(next);
      storage.setItem(key, data);
      snapshot = data;
      if (migrate && legacy !== null) {
        storage.removeItem(legacyKey);
        legacy = null;
      }
    },
  };
}
