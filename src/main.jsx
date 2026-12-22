import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { catalog } from "./archive-data.js";
import { SystemView } from "./SystemView.jsx";
import { SystemLabel } from "./SystemLabel.jsx";
import { SearchPage } from "./SearchPage.jsx";
import {
  PersonalArchiveProvider,
  usePersonalArchive,
  FavoritesPage,
  RecentSection,
} from "./PersonalArchive.jsx";
import { parseSearchRoute } from "./search-routes.js";
import { ArchiveSearch } from "./ArchiveSearch.jsx";
import { PortalAtmosphere } from "./PortalAtmosphere.jsx";
import { WelcomeNotice, ContactPage } from "./Community.jsx";
import { Icon } from "./Icons.jsx";
import { Home } from "./Home.jsx";
import { SiteMark } from "./BrandMark.jsx";
import { NavigationDrawer } from "./NavigationDrawer.jsx";
import {
  PrivacyProvider,
  PrivacyNotices,
  PrivacyPage,
  usePrivacy,
} from "./Privacy.jsx";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "./styles.css";
import "./sheets.css";
import "./community.css";
import "./portals.css";
import "./sheet-themes.css";
import "./changeling-stained.css";
import "./selected-sheet-themes.css";
import "./privacy.css";
import "./brand.css";
import "./archive-tools.css";
import "./home.css";

const SYSTEM_THEMES = {
  aparicao: "theme-aparicao",
  changeling: "theme-changeling",
  cacador: "theme-cacador",
  vampiro: "theme-vampiro",
  mago: "theme-mago",
};

function SystemMenu({ sheets = false }) {
  const menu = useRef(null);
  useEffect(() => {
    const outside = (event) => {
      if (menu.current && !menu.current.contains(event.target))
        menu.current.open = false;
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);
  return (
    <details
      className="portal-document-menu"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          menu.current.open = false;
          menu.current.querySelector("summary").focus();
        }
      }}
    >
      <summary>
        {sheets ? "Fichas" : "Sistemas"} <Icon name="chevron" size={14} />
      </summary>
      <div>
        {catalog.map((system) => (
          <a
            key={system.id}
            href={`#/sistema/${system.id}${sheets ? "/ficha" : ""}`}
            onClick={() => {
              menu.current.open = false;
            }}
          >
            <SystemLabel system={system} />
            <Icon name={sheets ? "sheet" : "arrow"} size={16} />
          </a>
        ))}
      </div>
    </details>
  );
}

function App() {
  const systems = catalog;
  const { setSettingsOpen } = usePrivacy();
  const { library, storageError } = usePersonalArchive();
  const [route, setRoute] = useState(location.hash);
  const [edition, setEdition] = useState("Todas as edições");
  const [layout, setLayout] = useState("grid");
  const [menu, setMenu] = useState(false);
  const menuTrigger = useRef(null);
  const closeMenu = useCallback(() => setMenu(false), []);
  useEffect(() => {
    const onHash = () => {
      setRoute(location.hash);
      setMenu(false);
      // Deep links are positioned by the library once its lazy content is ready.
      if (
        !location.hash.startsWith("#/sistema/") ||
        !location.hash.split("/")[4] ||
        location.hash.split("/")[3] === "documentos"
      )
        window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const selectedId = route.startsWith("#/sistema/")
    ? route.split("/")[2]
    : null;
  const selected = systems.find((s) => s.id === selectedId);
  const aboutOpen = route === "#/sobre";
  const contactOpen = route === "#/contato";
  const privacyOpen = route === "#/privacidade";
  const favoritesOpen = route === "#/favoritos";
  const recentOpen = route === "#/recentes";
  const searchOpen = route === "#/busca" || route.startsWith("#/busca?");
  const home =
    !selectedId &&
    !aboutOpen &&
    !contactOpen &&
    !privacyOpen &&
    !favoritesOpen &&
    !recentOpen &&
    !searchOpen;
  const searchSystemId = searchOpen
    ? parseSearchRoute(route, systems).systemId
    : null;
  useEffect(() => {
    document.title = aboutOpen
      ? "Sobre o projeto — Arquivo das Trevas"
      : selected
        ? `${selected.name} ${selected.editionLabel}: ${selected.subtitle} — Arquivo das Trevas`
        : searchOpen
          ? "Busca — Arquivo das Trevas"
          : favoritesOpen
            ? "Favoritos e coleções — Arquivo das Trevas"
            : recentOpen
              ? "Vistos recentemente — Arquivo das Trevas"
              : privacyOpen
                ? "Privacidade — Arquivo das Trevas"
                : contactOpen
                  ? "Contato — Arquivo das Trevas"
                  : "Arquivo das Trevas — Acervo de sistemas";
  }, [
    selected,
    aboutOpen,
    contactOpen,
    privacyOpen,
    searchOpen,
    favoritesOpen,
    recentOpen,
  ]);
  function navigate(nextView) {
    location.hash =
      nextView === "about"
        ? "#/sobre"
        : nextView === "favorites"
          ? "#/favoritos"
          : "";
    window.scrollTo(0, 0);
    setMenu(false);
  }
  return (
    <div
      className={`app-shell portal-theme ${home ? "portal-home" : ""} ${SYSTEM_THEMES[selectedId] || ""}`}
    >
      {!home && <PortalAtmosphere systemId={selected?.id} />}
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          const content = document.getElementById("main-content");
          content?.focus();
          content?.scrollIntoView({ block: "start" });
        }}
      >
        Pular para o conteúdo
      </a>
      <header className="portal-header">
        <a
          className="brand portal-brand"
          href="#"
          onClick={() => navigate("all")}
        >
          <span className="brand-mark">
            <SiteMark />
          </span>
          <span>
            Arquivo <span className="brand-bottom">das Trevas</span>
          </span>
        </a>
        <nav className="portal-navigation" aria-label="Navegação principal">
          <button
            className={home ? "current" : ""}
            aria-current={home ? "page" : undefined}
            onClick={() => navigate("all")}
          >
            Início
          </button>
          <SystemMenu />
          <SystemMenu sheets />
          <a href="#/contato" className={contactOpen ? "current" : ""}>
            Contato
          </a>
        </nav>
        {!home && (
          <ArchiveSearch
            systems={systems}
            systemId={selected?.id || searchSystemId}
            route={route}
          />
        )}
        {home && (
          <a className="portal-history" href="#/recentes">
            <Icon name="history" size={19} /> Recentes
          </a>
        )}
        <button
          className={`icon-button portal-favorites ${favoritesOpen ? "is-favorite" : ""}`}
          onClick={() => navigate("favorites")}
          aria-label="Ver favoritos"
          title="Seus favoritos"
        >
          <Icon name="star" />
          {home && <span>Favoritos</span>}
        </button>
        <button
          ref={menuTrigger}
          className="mobile-menu icon-button"
          aria-label="Abrir navegação"
          aria-expanded={menu}
          aria-haspopup="dialog"
          aria-controls="site-navigation"
          onClick={() => setMenu(true)}
        >
          <Icon name="menu" />
        </button>
      </header>
      <NavigationDrawer
        open={menu}
        onClose={closeMenu}
        triggerRef={menuTrigger}
      >
        <button
          className="drawer-close icon-button"
          aria-label="Fechar navegação"
          onClick={() => setMenu(false)}
        >
          <Icon name="close" />
        </button>
        <a className="brand" href="#" onClick={() => navigate("all")}>
          <span className="brand-mark">
            <SiteMark />
          </span>
          <span>
            ARQUIVO<span className="brand-bottom">DAS TREVAS</span>
          </span>
        </a>
        <div className="sidebar-label">SEU GUIA NA ESCURIDÃO</div>
        <nav className="main-nav" aria-label="Navegação principal">
          <button
            className={home ? "active" : ""}
            onClick={() => navigate("all")}
          >
            <Icon name="grid" /> Acervo de sistemas{" "}
            <span>{systems.length}</span>
          </button>
          <button
            className={favoritesOpen ? "active" : ""}
            onClick={() => navigate("favorites")}
          >
            <Icon name="star" /> Favoritos <span>{library.items.length}</span>
          </button>
          <a className={recentOpen ? "active" : ""} href="#/recentes">
            <Icon name="book" /> Vistos recentemente
          </a>
        </nav>
        <div className="sidebar-label system-label">EXPLORE OS SISTEMAS</div>
        <nav className="system-nav" aria-label="Sistemas de RPG">
          {systems.map((s) => (
            <a
              href={`#/sistema/${s.id}`}
              className={selectedId === s.id ? "selected" : ""}
              key={s.id}
            >
              <span className={`system-dot ${s.kind}`} />
              <SystemLabel system={s} />
              <Icon name="arrow" size={14} />
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="tiny-star">✧</span>
            <p>
              Todo segredo merece
              <br />
              um lugar para ser guardado.
            </p>
          </div>
          <a
            className="about-link contact-nav-link"
            href="#/contato"
            aria-current={contactOpen ? "page" : undefined}
          >
            <Icon name="mail" size={17} /> Contato
          </a>
          <button className="about-link" onClick={() => navigate("about")}>
            <Icon name="info" size={17} /> Sobre o projeto
          </button>
          <span className="version">ACERVO INDEPENDENTE · V.0.4</span>
        </div>
      </NavigationDrawer>
      <div className="workspace">
        <main id="main-content" tabIndex={-1}>
          {storageError && (
            <div className="notice" role="alert">
              O navegador não permitiu salvar seus favoritos, coleções ou
              histórico. Você pode continuar usando o acervo, mas esses dados
              podem não ser mantidos ao fechar a página.
            </div>
          )}
          {selectedId && !selected ? (
            <div className="empty-state">
              <Icon name="search" size={34} />
              <h1>Sistema não encontrado</h1>
              <p>Esse endereço não corresponde a um sistema do acervo atual.</p>
              <button className="button" onClick={() => navigate("all")}>
                Voltar ao acervo
              </button>
            </div>
          ) : selected ? (
            <SystemView key={selected.id} system={selected} route={route} />
          ) : searchOpen ? (
            <SearchPage route={route} />
          ) : favoritesOpen ? (
            <FavoritesPage />
          ) : recentOpen ? (
            <RecentSection full />
          ) : contactOpen ? (
            <ContactPage onBack={() => navigate("all")} />
          ) : privacyOpen ? (
            <PrivacyPage onBack={() => navigate("all")} />
          ) : aboutOpen ? (
            <About />
          ) : (
            <Home
              route={route}
              edition={edition}
              setEdition={setEdition}
              layout={layout}
              setLayout={setLayout}
            />
          )}
          <PrivacyNotices hideBanner={privacyOpen} />
          {home && <WelcomeNotice />}
          <footer className="footer">
            <span>
              ARQUIVO DAS TREVAS <span className="footer-diamond">◇</span> Feito
              para quem conta histórias.
            </span>
            <span>
              Projeto de fãs · Sem vínculo oficial com World of Darkness
              {" · "}
              <a href="#/contato">Contato</a>
              {" · "}
              <a href="#/recentes">Vistos recentemente</a>
              {" · "}
              <a href="#/privacidade">Privacidade</a>
              {" · "}
              <button
                className="footer-about"
                onClick={() => setSettingsOpen(true)}
              >
                Preferências de privacidade
              </button>
              {" · "}
              <button
                className="footer-about"
                onClick={() => navigate("about")}
              >
                Sobre o projeto
              </button>
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
function About() {
  return (
    <div className="about-page">
      <div className="eyebrow">DE FÃS PARA FÃS</div>
      <h1>
        Um lugar para suas
        <br />
        próximas histórias.
      </h1>
      <p>
        O Arquivo das Trevas é uma base independente para organizar informações
        sobre os jogos do Mundo das Trevas. Aqui, cada sistema tem seu espaço e
        cada referência pode indicar sua edição e origem.
      </p>
      <div className="about-cards">
        <section>
          <Icon name="book" />
          <h2>Um acervo em construção</h2>
          <p>
            O acervo reúne histórias, regras, poderes e estruturas de ficha,
            organizados por sistema e edição para facilitar a consulta durante
            suas crônicas.
          </p>
        </section>
        <section>
          <Icon name="book" />
          <h2>Referências para sua mesa</h2>
          <p>
            Explore lore, regras e poderes por sistema e edição. Use as fichas
            para anotar seus personagens e guardar uma cópia no seu navegador.
          </p>
        </section>
      </div>
      <p className="legal-copy">
        Projeto não oficial, sem afiliação com a Paradox Interactive ou suas
        editoras. World of Darkness e os nomes dos jogos pertencem aos
        respectivos titulares. Os símbolos deste site são ilustrações
        geométricas próprias.
      </p>
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PrivacyProvider>
      <PersonalArchiveProvider>
        <App />
      </PersonalArchiveProvider>
    </PrivacyProvider>
  </React.StrictMode>,
);
