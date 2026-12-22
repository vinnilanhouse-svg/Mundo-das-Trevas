import React, { useEffect, useMemo, useRef, useState } from "react";
import { SheetPages } from "./SheetPages.jsx";
import { SystemLabel } from "./SystemLabel.jsx";
import { Icon } from "./Icons.jsx";
import { createSheetReferences } from "./sheet-references.js";
import { creationGuide } from "./creation-guide.js";
import {
  addSheet,
  blankBook,
  deleteActive,
  emptySheet,
  exportValues,
  importValues,
  openSheets,
  replaceActive,
  sheetNames,
} from "./character-sheets.js";
import "./characters.css";

const nameKey = "identidade-nome";

function readSession(system) {
  try {
    return openSheets(system, window.localStorage);
  } catch {
    return {
      book: blankBook(),
      error:
        "Não foi possível ler as fichas locais. Os dados anteriores foram preservados. Exporte suas edições antes de sair.",
    };
  }
}

function focusField(id) {
  const field = document.getElementById(`sheet-field-${id}`);
  if (!field) return;
  field.closest(".character-sheet").open = true;
  field.focus({ preventScroll: true });
  field.scrollIntoView({ block: "center" });
}

function CreationGuide({ steps, guide }) {
  return (
    <details className="creation-guide" ref={guide}>
      <summary>
        <Icon name="book" size={22} />
        <span>Guia de criação de personagem</span>
        <small>{steps.length} passos</small>
        <Icon name="chevron" size={18} />
      </summary>
      <p>
        Use os atalhos para preencher a ficha. As referências abrem em outra aba
        para você consultar as regras sem sair daqui.
      </p>
      <ol>
        {steps.map(({ title, text, links, rule }) => (
          <li key={title}>
            <h4>{title}</h4>
            <p>{text}</p>
            <div className="guide-links">
              {links.map(({ label, href, id }) => (
                <a
                  key={id}
                  href={href}
                  onClick={() => {
                    if (location.hash === href) focusField(id);
                  }}
                >
                  {label} ↓
                </a>
              ))}
            </div>
            <a
              className="guide-reference"
              href={rule.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="book" size={14} /> {rule.title}{" "}
              <Icon name="external" size={13} />
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}

export function CharacterSheet({ system, route }) {
  const [session] = useState(() => readSession(system));
  const [book, setBook] = useState(session.book);
  const latest = useRef(book);
  const [error, setError] = useState(session.error);
  const [message, setMessage] = useState("");
  const [action, setAction] = useState("");
  const fileRef = useRef(null);
  const guide = useRef(null);
  const references = useMemo(() => createSheetReferences(system), [system]);
  const steps = useMemo(
    () => creationGuide(system, references),
    [system, references],
  );
  const names = sheetNames(book.sheets);
  const name = names[book.active];
  const values = book.sheets[book.active] || emptySheet(system);

  useEffect(() => {
    const field = route.split("/")[5];
    if (
      route.includes("/ficha/campo/") &&
      system.sheet.groups.some((group) =>
        group.fields.some(({ id }) => id === field),
      )
    ) {
      if (steps.some((step) => step.links.some(({ id }) => id === field)))
        guide.current.open = true;
      const frame = requestAnimationFrame(() => focusField(field));
      return () => cancelAnimationFrame(frame);
    }
  }, [route, steps, system]);

  function commit(next, feedback) {
    latest.current = next;
    setBook(next);
    try {
      if (!session.save) {
        setMessage("Alteração disponível apenas nesta tela.");
        return;
      }
      session.save(next);
      setError("");
      setMessage(feedback);
    } catch (err) {
      setError(
        err.name === "Error"
          ? err.message
          : "O navegador não salvou as alterações. Exporte cada ficha alterada antes de sair.",
      );
      setMessage("");
    }
  }

  function change(id, value) {
    commit(
      replaceActive(book, { ...values, [id]: value }),
      "Ficha salva neste navegador.",
    );
  }

  function submitName(event) {
    event.preventDefault();
    const newName = new FormData(event.currentTarget).get("character").trim();
    if (!newName) {
      setMessage("Informe um nome para a ficha.");
      return;
    }
    const next = {
      ...(action === "new" ? emptySheet(system) : values),
      [nameKey]: newName,
    };
    if (action === "rename") {
      commit(replaceActive(book, next), "Ficha renomeada.");
    } else {
      commit(
        addSheet(book, next),
        action === "new" ? "Ficha criada." : "Cópia criada.",
      );
      if (action === "new") guide.current.open = true;
    }
    setAction("");
  }

  function download() {
    const blob = new Blob(
      [JSON.stringify(exportValues(system, values), null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const suffix = (name || "nova")
      .replace(/[^\p{L}\p{N}-]+/gu, "-")
      .slice(0, 80);
    a.download = `ficha-${system.id}-${system.editionLabel}-${suffix}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Ficha exportada. O arquivo pode conter dados pessoais.");
  }

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 2_000_000) {
      setMessage("Importe um JSON de ficha de até 2 MB.");
      return;
    }
    try {
      const imported = importValues(system, JSON.parse(await file.text()));
      setAction("");
      commit(
        addSheet(latest.current, imported),
        "Importada como uma nova ficha.",
      );
    } catch (err) {
      setMessage(
        err instanceof SyntaxError
          ? "O arquivo não é um JSON válido."
          : err.message,
      );
    }
  }

  function remove(clearOnly) {
    const question = clearOnly
      ? `Limpar os campos de “${name}” e manter apenas o nome?`
      : `Excluir a ficha “${name}” deste navegador?`;
    if (
      !window.confirm(
        question + " Exporte uma cópia antes de continuar se quiser guardá-la.",
      )
    )
      return;
    const cleared = { ...emptySheet(system), [nameKey]: values[nameKey] };
    setAction("");
    commit(
      clearOnly ? replaceActive(book, cleared) : deleteActive(book),
      clearOnly ? "Ficha limpa." : "Ficha excluída.",
    );
  }

  function backToGuide() {
    guide.current.open = true;
    guide.current.querySelector("summary").focus({ preventScroll: true });
    guide.current.scrollIntoView({ block: "start" });
  }

  return (
    <details className="character-sheet" open>
      <summary>
        Fichas de personagem — <SystemLabel system={system} />
      </summary>
      <div className="character-controls">
        <div className="character-picker">
          <label>
            Personagem
            <select
              value={book.active}
              disabled={!name}
              onChange={(event) => {
                setAction("");
                commit(
                  { ...book, active: Number(event.target.value) },
                  "Ficha selecionada.",
                );
              }}
            >
              {!name && <option value="0">Ficha em branco</option>}
              {names.map((label, index) => (
                <option key={index} value={index}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button className="button new-sheet" onClick={() => setAction("new")}>
            + Nova ficha
          </button>
          {name && (
            <>
              <button
                className="text-button"
                onClick={() => setAction("rename")}
              >
                Renomear
              </button>
              <button className="text-button" onClick={() => setAction("copy")}>
                Duplicar
              </button>
              <button
                className="text-button remove-sheet"
                onClick={() => remove(false)}
              >
                Excluir ficha
              </button>
            </>
          )}
        </div>
        {action && (
          <form
            key={action}
            className="character-naming"
            onSubmit={submitName}
            onKeyDown={(event) => {
              if (event.key === "Escape") setAction("");
            }}
          >
            <label>
              Nome do personagem
              <input
                name="character"
                maxLength={500}
                required
                pattern=".*\S.*"
                autoFocus
                autoComplete="off"
                defaultValue={
                  action === "rename"
                    ? values[nameKey]
                    : action === "copy"
                      ? `${name.slice(0, 490)} (cópia)`
                      : ""
                }
              />
            </label>
            <button className="button" type="submit">
              {action === "new"
                ? "Criar ficha"
                : action === "copy"
                  ? "Criar cópia"
                  : "Salvar nome"}
            </button>
            <button
              className="text-button"
              type="button"
              onClick={() => setAction("")}
            >
              Cancelar
            </button>
          </form>
        )}
        <p>
          As fichas ficam somente neste navegador. Exporte uma cópia de cada
          personagem para guardar.
        </p>
        {error && (
          <p className="sheet-error" role="alert">
            {error}
          </p>
        )}
        <CreationGuide steps={steps} guide={guide} />
      </div>
      <p className="sheet-notice">{system.sheet.notice}</p>
      <div className="sheet-actions">
        <button className="button" onClick={download}>
          Exportar ficha JSON
        </button>
        <button className="button" onClick={() => fileRef.current.click()}>
          Importar ficha JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          onChange={upload}
          hidden
        />
        <button className="button" onClick={() => window.print()}>
          Imprimir / salvar PDF
        </button>
        {name && (
          <button className="text-button" onClick={() => remove(true)}>
            Limpar ficha
          </button>
        )}
      </div>
      <p className="sheet-message" role="status">
        {message ||
          (name
            ? "Ficha carregada."
            : "Preencha os campos ou use Nova ficha para começar.")}
      </p>
      <button className="return-guide" onClick={backToGuide}>
        ↑ Guia de criação
      </button>
      <SheetPages
        system={system}
        values={values}
        onChange={change}
        references={references}
      />
    </details>
  );
}
