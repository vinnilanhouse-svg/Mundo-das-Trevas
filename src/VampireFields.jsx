import React, { memo } from "react";
import { normalizeSearch } from "./search-query.js";
import { Icon } from "./Icons.jsx";
import { articleHref, groupHref } from "./library-routes.js";
import {
  specialtiesGroup,
  traitsGroup,
  traitKinds,
  traitCost,
  traitTotals,
} from "./vampire-options.js";

function Entry({ field, value, onChange, placeholder, list, children }) {
  return (
    <div className="v5-entry" data-field-id={field.id}>
      <input
        id={"sheet-field-" + field.id}
        aria-label={field.label}
        list={list}
        placeholder={placeholder}
        maxLength={500}
        value={value}
        onChange={(event) => onChange(field.id, event.target.value)}
      />
      <span className="v5-print" aria-hidden="true">
        {value}
      </span>
      {children}
    </div>
  );
}

export function VampireHelp({ title }) {
  if (title === "Habilidades")
    return (
      <p className="v5-help">
        <a href={groupHref("vampiro", "mechanics", specialtiesGroup)}>
          Especializações <Icon name="external" size={13} />
        </a>{" "}
        Separe os nomes por vírgula. Some +1 dado por teste se uma delas se
        aplicar.
      </p>
    );
  if (title === traitsGroup)
    return (
      <p className="v5-help">
        <a href={groupHref("vampiro", "mechanics", traitsGroup)}>
          Consultar opções e custos <Icon name="external" size={13} />
        </a>{" "}
        Na criação básica, distribua 7 pontos de Vantagens e pelo menos 2 de
        Defeitos. Confira as opções de Westhaven com a mesa.
      </p>
    );
  return null;
}

function Skills({ fields, options, renderRating, values, onChange }) {
  return fields
    .filter((f) => f.kind === "rating")
    .map((field, i) => {
      const spec = fields[i * 2 + 1];
      const article = options.skills.get(field.id);
      const list = "choices-" + spec.id;
      return (
        <div className="v5-skill" key={field.id}>
          {renderRating(field, false)}
          <Entry
            field={spec}
            value={values[spec.id]}
            onChange={onChange}
            placeholder="Especializações"
            list={list}
          >
            <a
              href={articleHref("vampiro", article)}
              aria-label={article.title}
              title={article.title}
            >
              <Icon name="external" size={17} />
            </a>
            <datalist id={list}>
              {article.specialties.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </Entry>
        </div>
      );
    });
}

function Discipline({ fields, options, renderRating, values, onChange }) {
  const [name, rating, ...powers] = fields;
  const choice = options.disciplines.get(normalizeSearch(values[name.id]));
  const list = "powers-" + name.id;
  return (
    <>
      <div className="v5-discipline">
        <Entry
          field={name}
          value={values[name.id]}
          onChange={onChange}
          placeholder="Disciplina"
          list="v5-disciplines"
        >
          {choice && (
            <a
              href={articleHref("vampiro", choice.article)}
              aria-label={"Poderes de " + choice.article.powerFamily}
            >
              <Icon name="external" size={17} />
            </a>
          )}
        </Entry>
        {renderRating(rating, true)}
      </div>
      {powers.map((field, i) => (
        <div key={field.id} className="v5-power">
          <span>{i + 1}</span>
          <Entry
            field={field}
            value={values[field.id]}
            onChange={onChange}
            placeholder="Poder"
            list={choice ? list : undefined}
          />
        </div>
      ))}
      {choice && (
        <datalist id={list}>
          {choice.powers.map((title, i) => (
            <option key={i} value={title.replace(/^[1-5] · /, "")}>
              {title}
            </option>
          ))}
        </datalist>
      )}
    </>
  );
}

const TraitLists = memo(function TraitLists({ byKind }) {
  return [...byKind].map(([kind, items]) => (
    <datalist key={kind} id={"traits-" + kind}>
      {items.map((item) => (
        <option key={item.name + item.kind + item.page} value={item.name}>
          {item.kind} · {traitCost(item)}
          {item.clan && " · " + item.clan} · p. {item.page}
        </option>
      ))}
    </datalist>
  ));
});

function Traits({ fields, options, renderRating, values, onChange }) {
  const { advantages, flaws, unclassified } = traitTotals(fields, values);
  return (
    <>
      <div className="v5-totals" aria-live="polite">
        <span>
          Vantagens <b>{advantages}</b>
        </span>
        <span>
          Defeitos <b>{flaws}</b>
        </span>
        {unclassified > 0 && (
          <span>
            Pontos sem tipo <b>{unclassified}</b>
          </span>
        )}
      </div>
      <TraitLists byKind={options.byKind} />
      {fields
        .filter((f) => f.kind === "rating")
        .map((points, i) => {
          const type = fields[i * 3],
            name = fields[i * 3 + 1];
          const kind = values[type.id],
            value = values[name.id];
          const items = options.byKind.get(kind) || [];
          const search = normalizeSearch(value);
          const matches =
            search && items.filter((t) => normalizeSearch(t.name) === search);
          return (
            <div className="v5-trait" key={type.id}>
              <div data-field-id={type.id}>
                <select
                  id={"sheet-field-" + type.id}
                  value={kind}
                  aria-label={type.label}
                  onChange={(event) => onChange(type.id, event.target.value)}
                >
                  <option value="">Tipo do traço</option>
                  {kind && !traitKinds.includes(kind) && (
                    <option>{kind}</option>
                  )}
                  {traitKinds.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <span className="v5-print" aria-hidden="true">
                  {kind}
                </span>
              </div>
              <Entry
                field={name}
                value={value}
                onChange={onChange}
                placeholder={"Traço " + (i + 1)}
                list={"traits-" + kind}
              />
              {renderRating(points, true)}
              {matches?.length > 0 && (
                <div className="v5-matches">
                  {matches.map((item) => (
                    <a
                      key={item.kind + item.page}
                      href={
                        "#/sistema/vampiro/documentos/westhaven/" + item.page
                      }
                    >
                      {item.kind} · {traitCost(item)} · Westhaven p. {item.page}{" "}
                      <Icon name="external" size={13} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}
    </>
  );
}

export function VampireBlock({
  block,
  options,
  Rating,
  values,
  onChange,
  references,
}) {
  const Component = { skills: Skills, discipline: Discipline, traits: Traits }[
    block.variant
  ];
  const renderRating = (field, hideLabel) => (
    <Rating
      field={field}
      value={values[field.id]}
      onChange={onChange}
      hideLabel={hideLabel}
      systemId="vampiro"
      reference={references.field(field)}
    />
  );
  return (
    <Component
      fields={block.fields}
      options={options}
      values={values}
      onChange={onChange}
      renderRating={renderRating}
    />
  );
}
