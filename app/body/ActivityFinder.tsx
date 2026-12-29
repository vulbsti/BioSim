import { questionExample, sceneQuery } from "./sceneQuery";
import { createPortal } from "react-dom";
import { firstLook, insideViews, usePreviews, PictureLink, previewId, localPicture } from "./gallery";
import { type Ref, useImperativeHandle, useEffect, useRef, useState, useMemo } from "react";
import {
  FlaskConical,
  Droplets,
  GitCompare,
  ChevronRight,
  Compass,
  Grid2x2,
  DoorOpen,
  Search,
  X,
} from "lucide-react";
import {
  activeAt,
  subjects,
  sampleFor,
  localTitle,
  findScenes,
  type Destination,
  type Subject,
} from "./activities";
import type { Case, Frame } from "./model";
import { experiments } from "./model";
import { organs, type Region } from "./organs";
import { sceneKey, areaOf, areas, anatomicalOrder, nearOrgan, viewedAt } from "./activityAreas";
import { AnatomyMap, LocationRow, findLocations, mapArea, type Area } from "./Locations";
import { locationsList, type MapKey } from "./landmarks";
import { SystemMark } from "./Systems";
import { LayerMap } from "./LayerMap";
import {
  layerLabels,
  layerIndex,
  mapLayer,
  mapLayers,
  searchParts,
  type MapPart,
  type Layer,
} from "./layerPicker";

export type BrowseHere = { open: () => void; map: () => void };
export function Explore({
  ref,
  selected,
  partId,
  activeView,
  viewpoint,
  frame,
  comparingLipase,
  fermenting,
  mixed,
  id,
  clock,
  pause,
  enter,
  locate,
  pulse,
}: {
  ref: Ref<BrowseHere>;
  frame: Frame;
  selected: Region | null;
  partId?: string;
  activeView?: string;
  viewpoint: () => string | undefined;
  comparingLipase: boolean;
  fermenting: boolean;
  mixed: boolean;
  id: Case;
  clock: string;
  pause: () => void;
  enter: (d: Destination, fromSelection: boolean) => void;
  locate: (site: MapKey | Layer, partId?: string) => void;
  pulse: string;
}) {
  const modal = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null),
    results = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [spot, setSpot] = useState<string>();
  const [q, search] = useState("");
  const [category, filter] = useState<Subject | null>(null);
  const [place, chooseArea] = useState("");
  const [inside, showInside] = useState(false);
  const [local, stay] = useState(false);
  const [layer, setLayer] = useState<Layer>();
  const [indexes, setIndexes] = useState<Partial<Record<Layer, MapPart[]>>>({});
  const [indexErrors, setErrors] = useState<Partial<Record<Layer, boolean>>>({});
  const [zone, chooseZone] = useState<Area>("Whole body");
  const [mapping, map] = useState(false),
    [target, highlight] = useState<MapKey>();
  const needNames = shown && (mapping || !!q.trim());
  useEffect(() => {
    if (!needNames) return;
    for (const key of mapLayers) {
      if (!indexes[key] && !indexErrors[key])
        layerIndex(key)
          .then((items) => setIndexes((v) => ({ ...v, [key]: items })))
          .catch(() => setErrors((v) => ({ ...v, [key]: true })));
    }
  }, [needNames]);
  const body = experiments[id].name + " · " + clock;
  const opener = useRef(open);
  opener.current = open;
  const origin = locationsList.find((k) => k === selected);
  function locateMode() {
    map(true);
    setLayer(!q.trim() ? mapLayer(selected) : undefined);
    showInside(false);
    filter(null);
    chooseArea("");
    const start = q.trim() ? undefined : origin;
    chooseZone(start ? mapArea(start) : "Whole body");
    highlight(start);
  }
  useImperativeHandle(ref, () => ({ open: () => open(false, true), map: () => open(false, false, true) }));
  function open(key = false, near = false, onMap = false) {
    if (document.querySelector("dialog[open]")) return;
    setSpot(viewpoint());
    search("");
    filter(null);
    chooseArea(near ? "near" : "");
    stay(near);
    showInside(false);
    map(onMap);
    setLayer(onMap ? mapLayer(selected) : undefined);
    chooseZone(onMap && origin ? mapArea(origin) : "Whole body");
    highlight(onMap ? origin : undefined);
    pause();
    modal.current?.showModal();
    setShown(true);
    if (results.current) results.current.scrollTop = 0;
    if (key || (!near && matchMedia("(pointer:fine)").matches)) input.current?.focus();
  }
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        e.key !== "/" ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.repeat ||
        e.defaultPrevented ||
        document.querySelector("dialog[open]") ||
        (e.target instanceof HTMLElement && e.target.closest("input,select,textarea,[contenteditable]"))
      )
        return;
      e.preventDefault();
      opener.current(true);
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    const list = results.current;
    if (!list || list.closest(".partBrowse")) return;
    list.scrollTop = 0;
    // When opening from a selected part, reveal its row on short screens.
    // Moving the pointer across rows must never move the list.
    if (mapping && shown && !q && origin && zone === mapArea(origin)) {
      const row = list.querySelector<HTMLElement>('[data-place="' + origin + '"][data-near]');
      if (row)
        list.scrollTop = Math.max(
          0,
          row.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom + 5,
        );
    }
  }, [q, category, local, mapping, place, inside, zone, origin, shown]);
  const scoped = place === "near" && !!selected;
  const found =
    !shown || mapping
      ? []
      : findScenes(q, category, local ? id : undefined, mixed, comparingLipase, fermenting).filter(
          (d) => !local || activeAt(d, frame),
        );
  const withinArea = scoped
    ? found.filter((d) => nearOrgan(d, selected, activeView))
    : place
      ? found.filter((d) => areaOf(d)?.name === place)
      : found;
  // Use the curated sequence for browsing. When typing, keep findScenes'
  // title matches ahead of related terms so Enter opens the most relevant view.
  const visible = !inside
    ? withinArea
    : q.trim()
      ? withinArea.filter((d) => insideViews.includes(previewId(d)))
      : insideViews.flatMap((k) => withinArea.filter((d) => previewId(d) === k));
  const query = sceneQuery(q);
  const example = !mapping && !inside && !place && !category ? questionExample(query) : undefined;
  const featured = local ? undefined : example;
  const ExampleIcon =
    featured?.kind === "water" ? Droplets : featured?.kind === "insulin" ? GitCompare : FlaskConical;
  const total = visible.length + Number(!!featured);
  const count = total + (total === 1 ? " scene" : " scenes");
  const gallery = shown && !mapping && !local && !q.trim() && !place && !category;
  const pics = usePreviews(shown && !mapping);
  const highlights = inside
    ? visible
    : gallery
      ? firstLook.flatMap((k) => visible.filter((d) => previewId(d) === k))
      : [];
  const rest = visible.filter((d) => !highlights.includes(d));
  const others = q.trim() ? rest : anatomicalOrder(rest);
  const current =
    local && scoped && activeView
      ? others.find(
          (d) =>
            (d.region === selected ||
              ((activeView === "elbow" || activeView === "palm") && selected === "bones") ||
              [
                "trypsin-start",
                "lipase-cut",
                "mixing",
                "drops",
                "lymph-valve",
                "biliary",
                "bile-pouch",
                "bile-route",
                "juice-path",
              ].includes(activeView)) &&
            (sceneKey(d) === (spot ?? activeView) || (d.view === "activity" && activeView === "activity")),
        )
      : undefined;
  if (scoped) {
    const primary = current && areaOf(current);
    const home = (d: Destination) =>
      primary && areaOf(d) === primary ? -1 : Number(!areaOf(d)?.organs.includes(selected));
    others.sort((a, b) => (a === current ? -1 : b === current ? 1 : home(a) - home(b)));
  }
  const sites = (mapping || (!inside && !place && !category && q.trim()) ? findLocations(q) : []).filter(
    (k) => !mapping || zone === "Whole body" || mapArea(k) === zone,
  );
  const matching = useMemo(() => {
    const found: Partial<Record<Layer, MapPart[]>> = {};
    if (needNames)
      for (const key of mapLayers) {
        const items = indexes[key];
        if (items) found[key] = searchParts(items, q);
      }
    return found;
  }, [indexes, needNames, q]);
  // A name from another layer can be entered directly. Prefer the current layer,
  // then a matching organ, then an exact atlas name over a partial match.
  const firstMatch = q.trim()
    ? (mapLayers.find((k) => matching[k]?.[0]?.name.toLowerCase() === q.trim().toLowerCase()) ??
      mapLayers.find((k) => matching[k]?.length))
    : undefined;
  const showLayer = !mapping
    ? undefined
    : layer && (!q.trim() || matching[layer]?.length || !indexes[layer])
      ? layer
      : sites.length
        ? undefined
        : (firstMatch ?? layer);
  const resultsLayer = showLayer ?? firstMatch;
  const named = (resultsLayer && matching[resultsLayer]) || [];
  const offerParts = !!(
    !mapping &&
    !place &&
    !category &&
    !inside &&
    q.trim().length >= 3 &&
    named.length &&
    !sites.length &&
    !featured &&
    (!visible.length ||
      query.locating ||
      /\b(biceps|triceps|deltoid|frontalis|gastrocnemius|artery|vein|femur|patella|kneecap|shin|bone)\b/i.test(
        q,
      ))
  );
  const choosePart = (p: MapPart) => {
    modal.current?.close();
    locate(p.layer, p.id);
  };
  function openParts() {
    locateMode();
    setLayer(firstMatch);
  }
  // Offer the same search in Examples before clearing the question. Merely
  // switching the list must never change a meal or introduce new inputs.
  const otherCount =
    shown &&
    local &&
    !example &&
    !mapping &&
    !inside &&
    !place &&
    !category &&
    q.trim() &&
    !sites.length &&
    !visible.length
      ? findScenes(q, null).length
      : 0;
  const canSwitch = local && (!!example || otherCount > 0);
  const locationFirst = !mapping && query.locating && sites.length > 0;
  const ordered = areas.slice().sort((a, b) => a.name.localeCompare(b.name));
  const here = target && sites.includes(target) ? target : sites.length === 1 ? sites[0] : undefined;
  const crop =
    mapping && q.trim() && sites.length && sites.every((k) => mapArea(k) === mapArea(sites[0]))
      ? mapArea(sites[0])
      : zone;
  const selectSite = (key: MapKey) => {
    modal.current?.close();
    locate(key);
  };
  const locations = (
    <>
      {!!sites.length && !mapping && <div className="mapHeading">Locate on this body</div>}
      {sites.map((site) => (
        <LocationRow
          key={site}
          site={site}
          active={mapping && site === here}
          locate={selectSite}
          highlight={highlight}
        />
      ))}
    </>
  );

  return (
    <>
      <button
        className="discover"
        aria-label="Explore"
        aria-haspopup="dialog"
        title="Explore the body (/)"
        aria-keyshortcuts="/"
        onClick={() => open()}
      >
        <Compass size={18} />
        Explore
      </button>
      {/* The compact full-screen player can hide its header. The same
          gallery remains usable from the camera row and keyboard. */}
      {typeof document !== "undefined" &&
        createPortal(
          <dialog
            ref={modal}
            onClose={(e) => {
              // A queued close event can arrive after the next showModal().
              if (!e.currentTarget.open) setShown(false);
            }}
            className={scoped ? "explorer fromSelection" : "explorer"}
            aria-labelledby="explore-title"
            onClick={(e) => {
              if (e.target === modal.current) modal.current.close();
            }}
          >
            <div className="exploreInner">
              <div className="exploreTop">
                <h2 id="explore-title">
                  Explore<span> the body</span>
                </h2>
                {mapping && (
                  <div className="locateTypes" role="group" aria-label="Map layer">
                    <button
                      type="button"
                      aria-pressed={!showLayer}
                      onClick={() => {
                        setLayer(undefined);
                        search("");
                        chooseZone("Whole body");
                        highlight(undefined);
                      }}
                    >
                      Organs
                    </button>
                    {mapLayers.map((key) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={showLayer === key}
                        onClick={() => {
                          setLayer(key);
                          if (!matching[key]?.length) search("");
                          chooseZone("Whole body");
                        }}
                      >
                        {layerLabels[key]}
                      </button>
                    ))}
                  </div>
                )}
                {!mapping && (
                  <select
                    className="areaList"
                    aria-label="Browse by area"
                    value={place}
                    onChange={(e) => {
                      if (e.target.value === "near") showInside(false);
                      chooseArea(e.target.value);
                      filter(null);
                      search("");
                    }}
                  >
                    <option value="">All areas</option>
                    {selected && (
                      <option value="near">
                        {viewedAt(activeView) ?? organs[selected][0]} &amp; connections
                      </option>
                    )}
                    {ordered.map((a) => (
                      <option key={a.name}>{a.name}</option>
                    ))}
                  </select>
                )}
                <button aria-label="Close explorer" onClick={() => modal.current?.close()}>
                  <X size={20} />
                </button>
              </div>
              {!scoped && (
                <label className="exploreQuery">
                  <Search size={18} />
                  <input
                    value={q}
                    type="search"
                    ref={input}
                    aria-label="Search activities"
                    placeholder={
                      mapping
                        ? showLayer
                          ? showLayer === "bones"
                            ? "Find a bone, e.g. kneecap"
                            : showLayer === "vessels"
                              ? "Find a vessel, e.g. femoral vein"
                              : "Find a muscle, e.g. right biceps"
                          : "Find an organ, muscle, bone or vessel"
                        : inside
                          ? "Search inside views"
                          : "Organ or question, e.g. “Why do I sweat?”"
                    }
                    onChange={(e) => {
                      search(e.target.value);
                      chooseZone("Whole body");
                      highlight(undefined);
                      filter(null);
                      chooseArea("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        modal.current?.close();
                      }
                      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                        // Closing restores focus to the opener. Do not let this same
                        // keystroke activate it while the selected tissue is loading.
                        e.preventDefault();
                        results.current?.querySelector<HTMLElement>(".destination")?.click();
                      }
                    }}
                  />
                </label>
              )}
              <div className="exploreMode">
                <div>
                  <button
                    aria-pressed={!mapping && !local}
                    onClick={() => {
                      map(false);
                      stay(false);
                    }}
                  >
                    Examples
                  </button>
                  <button
                    aria-pressed={!mapping && local}
                    onClick={() => {
                      map(false);
                      stay(true);
                    }}
                  >
                    This experiment
                  </button>
                  <button aria-pressed={mapping} onClick={locateMode}>
                    Locate
                  </button>
                </div>
                <span className={!mapping && !scoped ? "interiorSwitch" : undefined}>
                  {!mapping && !scoped && (
                    <button
                      aria-pressed={inside}
                      onClick={() => {
                        showInside(!inside);
                      }}
                    >
                      <DoorOpen aria-hidden="true" size={16} />
                      Step inside
                    </button>
                  )}
                  {mapping
                    ? "Select in place · " + clock
                    : local
                      ? "Sample images · Keep " + body
                      : count + " · Example inputs"}
                </span>
              </div>
              {shown && showLayer ? (
                indexes[showLayer] ? (
                  <LayerMap
                    key={showLayer + partId}
                    layer={showLayer}
                    items={indexes[showLayer]!}
                    matches={named}
                    q={q.trim()}
                    listRef={results}
                    clear={() => search("")}
                    current={selected === showLayer ? partId : undefined}
                    choose={choosePart}
                  />
                ) : (
                  <div className="mapHeading" role="status">
                    {indexErrors[showLayer]
                      ? "Couldn’t load these outlines. Try another layer or reload."
                      : "Loading outlines…"}
                  </div>
                )
              ) : (
                <div className={mapping ? "browse mapBrowse" : inside ? "browse insideShelf" : "browse"}>
                  {mapping ? (
                    <AnatomyMap
                      highlight={here}
                      area={crop}
                      sites={sites}
                      choose={selectSite}
                      focus={highlight}
                      setArea={(a) => {
                        search("");
                        chooseZone(a);
                        highlight(undefined);
                      }}
                    />
                  ) : (
                    !scoped && (
                      <div className="systems" role="group" aria-label="Filter activities">
                        {([null, ...subjects] as const).map((s) => (
                          <button
                            key={s ?? "all"}
                            aria-pressed={!place && s === category}
                            onClick={() => {
                              filter(s);
                              chooseArea("");
                              search("");
                            }}
                          >
                            {s ? <SystemMark subject={s} /> : <Grid2x2 width={34} height={26} />}
                            {s ?? (inside ? "All systems" : "All scenes")}
                          </button>
                        ))}
                      </div>
                    )
                  )}
                  <div className="discoveries" ref={results}>
                    {featured && (
                      <a
                        className="destination questionExample"
                        href={featured.href}
                        onClick={() => modal.current?.close()}
                      >
                        <ExampleIcon size={26} aria-hidden />
                        <div>
                          <strong>{featured.title}</strong>
                          <span>{featured.detail}</span>
                        </div>
                        <ChevronRight size={18} aria-hidden />
                      </a>
                    )}
                    {featured && visible.length > 0 && <div className="mapHeading">Related scenes</div>}
                    {offerParts && firstMatch && (
                      <button className="destination locationRow" onClick={openParts}>
                        <Search size={16} />
                        <div>
                          <strong>Find in {layerLabels[firstMatch].toLowerCase()}</strong>
                          <span>
                            {named[0].label}
                            {named.length > 1 ? " · " + (named.length - 1) + " more" : ""}
                          </span>
                        </div>
                        <ChevronRight size={16} />
                      </button>
                    )}
                    {locationFirst && locations}
                    {!mapping && locationFirst && visible.length > 0 && (
                      <div className="mapHeading">Explore its activity</div>
                    )}
                    {highlights.length > 0 && (
                      <>
                        <div className="sceneShelf">
                          {highlights.map((d) => (
                            <PictureLink
                              key={d.title}
                              entry={d}
                              picture={pics[local ? localPicture(d, id) : previewId(d)]}
                              visit={
                                local
                                  ? {
                                      id,
                                      area: areaOf(d)?.name ?? organs[d.region][0],
                                      enter: () => enter(d, false),
                                    }
                                  : undefined
                              }
                              close={() => modal.current?.close()}
                            />
                          ))}
                        </div>
                      </>
                    )}
                    {others.length > 0 && (
                      <div className="activityResults">
                        {others.map((d, i) => {
                          const area = areaOf(d)?.name ?? organs[d.region][0];
                          const section = !place && !q.trim() && (!i || areaOf(others[i - 1]) !== areaOf(d));
                          const src = pics[local ? localPicture(d, id) : previewId(d)];
                          const { label, href } = sampleFor(d);
                          const content = (
                            <>
                              <div className="resultPicture" data-scene={previewId(d)} aria-hidden="true">
                                {src ? (
                                  <img src={src} alt="" loading="lazy" />
                                ) : (
                                  <SystemMark subject={d.subject} />
                                )}
                              </div>
                              <div className="resultTitle">
                                <strong>{local ? localTitle(d, id) : d.title}</strong>
                                <span>
                                  {d === current
                                    ? "You’re here · " + area
                                    : local
                                      ? area
                                      : q.trim()
                                        ? area + " · " + label
                                        : label}
                                </span>
                              </div>
                              <ChevronRight size={16} />
                            </>
                          );
                          const close = () => modal.current?.close();
                          return (
                            <div className="foundActivity" key={d.title}>
                              {section && <h3>{area}</h3>}
                              {!local || d.view.startsWith("#") ? (
                                <a
                                  className="destination"
                                  href={local ? pulse + d.view : href}
                                  onClick={close}
                                >
                                  {content}
                                </a>
                              ) : (
                                <button
                                  className="destination"
                                  aria-current={d === current ? "location" : undefined}
                                  onClick={() => {
                                    close();
                                    if (d !== current) enter(d, scoped);
                                  }}
                                >
                                  {content}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {!locationFirst && locations}
                    {!sites.length && !visible.length && !featured && !offerParts && (
                      <div className="noActivity">
                        <b>
                          {mapping
                            ? "No matching organs"
                            : canSwitch
                              ? otherCount > 1
                                ? "Available in Examples"
                                : "Available as an example"
                              : "No matching scenes"}
                        </b>
                        <p>
                          {mapping
                            ? "Try another name or browse all locations."
                            : inside
                              ? "Switch off Step inside to see all matching views."
                              : local
                                ? canSwitch
                                  ? "Your experiment stays the same until you open an example."
                                  : "Try the examples or change your search."
                                : "Try another word such as blood, knee or acid."}
                        </p>
                        {canSwitch ? (
                          <button type="button" onClick={() => stay(false)}>
                            {otherCount > 1 ? "Show matching examples" : "Show this example"}
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              search("");
                              filter(null);
                              chooseArea("");
                              showInside(false);
                              stay(false);
                            }}
                          >
                            {mapping ? "Show all locations" : "Show all examples"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
