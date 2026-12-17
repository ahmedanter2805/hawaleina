import {
  Building2,
  Compass,
  GraduationCap,
  History,
  Info,
  Layers,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { RECENT_FEIN_SEARCHES_KEY } from '../config';
import { CAMPUS_FACULTIES, CAMPUS_PLACES } from '../data/places';
import { CampusPlace, FacultyId } from '../types';

type LanguageView = 'both' | 'en' | 'ar';
type FloorFilter = 'all' | 'First Floor' | 'Second Floor' | 'Third Floor';

const CATEGORY_LABELS: Record<CampusPlace['category'], string> = {
  hall: 'Lecture Hall',
  lab: 'Laboratory',
  classroom: 'Classroom',
  office: 'Office',
  service: 'Facility',
  building: 'Building',
  gate: 'Gate',
};

const FLOOR_OPTIONS: { key: FloorFilter; label: string }[] = [
  { key: 'all', label: 'All Floors' },
  { key: 'First Floor', label: 'First Floor | الدور الأول' },
  { key: 'Second Floor', label: 'Second Floor | الدور الثاني' },
  { key: 'Third Floor', label: 'Third Floor | الدور الثالث' },
];

function readRecentIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_FEIN_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function saveRecentId(placeId: string): string[] {
  const next = [placeId, ...readRecentIds().filter((id) => id !== placeId)].slice(
    0,
    5
  );
  try {
    localStorage.setItem(RECENT_FEIN_SEARCHES_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function Fein() {
  const [queryText, setQueryText] = useState('');
  const [selectedFacultyId, setSelectedFacultyId] =
    useState<FacultyId>('economics-business');
  const [floorFilter, setFloorFilter] = useState<FloorFilter>('all');
  const [selectedPlace, setSelectedPlace] = useState<CampusPlace | null>(null);
  const [langView, setLangView] = useState<LanguageView>('both');
  const [recentIds, setRecentIds] = useState<string[]>(() => readRecentIds());

  const selectedFaculty = useMemo(
    () =>
      CAMPUS_FACULTIES.find((f) => f.id === selectedFacultyId) ??
      CAMPUS_FACULTIES[0],
    [selectedFacultyId]
  );

  const matches = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return [];
    return CAMPUS_PLACES.filter((place) => {
      const hay = [
        place.name,
        place.nameAr,
        place.building,
        place.floor,
        place.room,
        place.category,
        place.landmarks,
        ...place.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [queryText]);

  const facultyPlaces = useMemo(() => {
    return CAMPUS_PLACES.filter((p) => {
      if (p.facultyId !== selectedFacultyId) return false;
      if (floorFilter !== 'all' && p.floor !== floorFilter) return false;
      return true;
    });
  }, [floorFilter, selectedFacultyId]);

  const popularPlaces = useMemo(
    () =>
      CAMPUS_PLACES.filter(
        (p) => p.popular && p.facultyId === selectedFacultyId
      ),
    [selectedFacultyId]
  );

  const recentPlaces = useMemo(
    () =>
      recentIds
        .map((id) => CAMPUS_PLACES.find((p) => p.id === id))
        .filter((p): p is CampusPlace => Boolean(p)),
    [recentIds]
  );

  const handleSelectPlace = (place: CampusPlace) => {
    setSelectedPlace(place);
    setSelectedFacultyId(place.facultyId);
    setQueryText(place.name);
    setRecentIds(saveRecentId(place.id));
  };

  const handleSelectFaculty = (facultyId: FacultyId) => {
    setSelectedFacultyId(facultyId);
    setFloorFilter('all');
    setSelectedPlace(null);
    setQueryText('');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = queryText.trim().toLowerCase();
    if (!trimmed || matches.length === 0) {
      setSelectedPlace(null);
      return;
    }
    const exactMatch = matches.find(
      (p) =>
        p.name.toLowerCase() === trimmed ||
        p.room.toLowerCase() === trimmed ||
        p.nameAr === queryText.trim()
    );
    if (exactMatch) {
      handleSelectPlace(exactMatch);
    } else if (matches.length === 1) {
      handleSelectPlace(matches[0]);
    } else {
      setSelectedPlace(null);
    }
  };

  const handleClear = () => {
    setQueryText('');
    setSelectedPlace(null);
  };

  const displayedList = queryText.trim() ? matches : facultyPlaces;

  return (
    <div className="space-y-6">
      {/* Header & Search Hero */}
      <section className="rounded-[20px] bg-[#EFE2CC] border border-[#E3D3BC] p-6 sm:p-8 shadow-sm">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 text-[#8B5E3C] text-xs font-bold mb-3">
            <Compass size={14} />
            Campus Location Finder
          </span>
          <h1 className="m-0 text-3xl sm:text-4xl font-extrabold text-[#4A3426]">
            FEIN – Find Your Place
          </h1>
          <p className="arabic-text m-0 mt-1.5 text-base sm:text-lg font-bold text-[#6B5B4B]">
            فين؟ اعرف مكانك في الجامعة بسهولة
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="mt-5 flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1 flex items-center min-h-[50px] rounded-full bg-white border border-[#E3D3BC] focus-within:border-[#8B5E3C] px-4 shadow-sm">
              <Search size={18} className="text-[#6B5B4B] flex-shrink-0 mr-2.5" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => {
                  const val = e.target.value;
                  setQueryText(val);
                  if (selectedPlace && val !== selectedPlace.name) {
                    setSelectedPlace(null);
                  }
                }}
                placeholder="Search e.g. Classroom 1, Hall 2, Office of the Dean..."
                aria-label="Search campus locations"
                className="w-full bg-transparent border-none outline-none py-2.5 text-[15px] font-medium text-[#2E2118] placeholder:text-[#6B5B4B]/70"
              />
              {queryText || selectedPlace ? (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear search"
                  className="ml-2 px-2.5 py-1 rounded-full text-xs font-bold text-[#6B5B4B] hover:bg-[#FAF5EA] inline-flex items-center gap-1 cursor-pointer"
                >
                  <X size={14} />
                  Clear
                </button>
              ) : null}
            </div>

            <Button type="submit" size="lg" className="sm:px-7">
              <Search size={17} />
              Search
            </Button>
          </form>

          {/* Live Suggestions while typing */}
          {queryText.trim() && !selectedPlace && matches.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {matches.slice(0, 6).map((place) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => handleSelectPlace(place)}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-[#E3D3BC] hover:border-[#8B5E3C] text-xs font-bold text-[#4A3426] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <MapPin size={13} className="text-[#C0703A]" />
                  <span>{place.name}</span>
                  <span className="text-[#6B5B4B] font-normal">
                    ({place.floor})
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Selected Location Full Details */}
      {selectedPlace ? (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#EDE0CE]">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#EFE2CC] text-[#8B5E3C] text-xs font-bold uppercase tracking-wider mb-2">
                {CATEGORY_LABELS[selectedPlace.category]}
              </span>
              <h2 className="m-0 text-2xl sm:text-3xl font-extrabold text-[#4A3426]">
                {selectedPlace.name}
              </h2>
              <p className="arabic-text m-0 mt-1 text-lg font-bold text-[#C0703A]">
                {selectedPlace.nameAr}
              </p>
            </div>

            <Button variant="secondary" size="sm" onClick={handleClear}>
              Back to Faculty Directory
            </Button>
          </div>

          {/* Metadata Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#FAF5EA] border border-[#EDE0CE] p-3.5 flex items-center gap-3">
              <Building2 size={18} className="text-[#8B5E3C] flex-shrink-0" />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B5B4B]">
                  Faculty / Building
                </div>
                <div className="text-sm font-bold text-[#4A3426]">
                  {selectedPlace.building}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF5EA] border border-[#EDE0CE] p-3.5 flex items-center gap-3">
              <Layers size={18} className="text-[#8B5E3C] flex-shrink-0" />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B5B4B]">
                  Floor
                </div>
                <div className="text-sm font-bold text-[#4A3426]">
                  {selectedPlace.floor}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF5EA] border border-[#EDE0CE] p-3.5 flex items-center gap-3">
              <MapPin size={18} className="text-[#8B5E3C] flex-shrink-0" />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B5B4B]">
                  Room / Area
                </div>
                <div className="text-sm font-bold text-[#4A3426]">
                  {selectedPlace.room}
                </div>
              </div>
            </div>
          </div>

          {/* Language View Switcher */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="m-0 text-sm font-extrabold uppercase tracking-wider text-[#4A3426]">
                Step-by-Step Directions
              </h3>
              <div className="inline-flex rounded-full bg-[#EFE2CC] p-1 gap-1">
                {(
                  [
                    { key: 'both', label: 'Both Languages' },
                    { key: 'en', label: 'English' },
                    { key: 'ar', label: 'العربية' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setLangView(tab.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      langView === tab.key
                        ? 'bg-[#8B5E3C] text-white'
                        : 'text-[#4A3426] hover:bg-white/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`grid gap-4 ${
                langView === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {langView === 'both' || langView === 'en' ? (
                <div className="rounded-[16px] bg-[#FAF5EA] border border-[#E3D3BC] p-5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#8B5E3C] mb-2">
                    English Directions
                  </div>
                  <p className="m-0 text-[15px] leading-relaxed text-[#2E2118]">
                    {selectedPlace.directionsEn}
                  </p>
                </div>
              ) : null}

              {langView === 'both' || langView === 'ar' ? (
                <div className="rounded-[16px] bg-[#EFE2CC]/65 border border-[#E3D3BC] p-5">
                  <div className="text-xs font-extrabold text-[#8B5E3C] text-right mb-2">
                    الوصف بالعربية
                  </div>
                  <p className="arabic-text m-0 text-[15.5px] font-semibold text-[#2E2118]">
                    {selectedPlace.directionsAr}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Nearby Landmarks & Additional Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAF5EA] border border-[#EDE0CE] p-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#C0703A] mb-1.5">
                Nearby Landmarks
              </div>
              <p className="m-0 text-sm font-medium text-[#4A3426]">
                {selectedPlace.landmarks}
              </p>
            </div>

            {selectedPlace.additionalInfo ? (
              <div className="rounded-xl bg-[#FAF5EA] border border-[#EDE0CE] p-4 flex items-start gap-2.5">
                <Info size={17} className="text-[#8B5E3C] flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#8B5E3C] mb-1">
                    Additional Notes
                  </div>
                  <p className="m-0 text-sm text-[#4A3426]">
                    {selectedPlace.additionalInfo}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </Card>
      ) : queryText.trim() && matches.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Compass size={30} />}
            title="No matching location found"
            subtitle="Try searching by room name (e.g. Classroom 1, Hall 2), office (Dean), or choose a faculty below."
            actionLabel="Show All Locations"
            onAction={handleClear}
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Faculty Selector */}
          {!queryText.trim() ? (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <GraduationCap size={17} className="text-[#8B5E3C]" />
                <h2 className="m-0 text-sm font-extrabold uppercase tracking-wider text-[#4A3426]">
                  Faculties / الكليات
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CAMPUS_FACULTIES.map((faculty) => {
                  const isActive = faculty.id === selectedFacultyId;
                  const count = CAMPUS_PLACES.filter(
                    (p) => p.facultyId === faculty.id
                  ).length;

                  return (
                    <button
                      key={faculty.id}
                      type="button"
                      onClick={() => handleSelectFaculty(faculty.id)}
                      className={`text-left rounded-[16px] border p-4 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#8B5E3C] border-[#8B5E3C] text-white shadow-md'
                          : 'bg-white border-[#E3D3BC] text-[#4A3426] hover:bg-[#EFE2CC]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-extrabold leading-snug">
                          {faculty.name}
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex-shrink-0 ${
                            faculty.available
                              ? isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-[#E6F4EC] text-[#2E7D4F]'
                              : isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-[#EFE2CC] text-[#6B5B4B]'
                          }`}
                        >
                          {faculty.available ? `${count} places` : 'Not found yet'}
                        </span>
                      </div>
                      <div
                        className={`arabic-text text-xs font-semibold mt-1 ${
                          isActive ? 'text-[#FAF5EA]/90' : 'text-[#6B5B4B]'
                        }`}
                      >
                        {faculty.nameAr}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* If selected faculty is not available yet (only when not searching) */}
          {!queryText.trim() && !selectedFaculty.available ? (
            <Card>
              <EmptyState
                icon={<Building2 size={30} />}
                title={`${selectedFaculty.name} — Not found yet`}
                subtitle="Locations and bilingual directions for this faculty have not been added yet."
                actionLabel="Browse Economics & Business Administration"
                onAction={() => handleSelectFaculty('economics-business')}
              />
            </Card>
          ) : (
            <>
              {/* Recently Searched */}
              {!queryText.trim() && recentPlaces.length > 0 ? (
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <History size={16} className="text-[#8B5E3C]" />
                    <h2 className="m-0 text-sm font-extrabold uppercase tracking-wider text-[#4A3426]">
                      Recently Searched
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentPlaces.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => handleSelectPlace(place)}
                        className="px-4 py-2 rounded-full bg-white border border-[#E3D3BC] hover:border-[#8B5E3C] text-sm font-semibold text-[#4A3426] inline-flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                      >
                        <MapPin size={14} className="text-[#C0703A]" />
                        <span>{place.name}</span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Popular Locations */}
              {!queryText.trim() && popularPlaces.length > 0 ? (
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles size={16} className="text-[#C0703A]" />
                    <h2 className="m-0 text-sm font-extrabold uppercase tracking-wider text-[#4A3426]">
                      Popular in {selectedFaculty.name}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {popularPlaces.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => handleSelectPlace(place)}
                        className="text-left rounded-[16px] bg-[#EFE2CC]/75 hover:bg-[#EFE2CC] border border-[#E3D3BC] p-4 transition-colors cursor-pointer"
                      >
                        <div className="text-sm font-extrabold text-[#4A3426]">
                          {place.name}
                        </div>
                        <div className="arabic-text text-xs font-bold text-[#8B5E3C] mt-0.5">
                          {place.nameAr}
                        </div>
                        <div className="text-xs text-[#6B5B4B] mt-2">
                          {place.floor}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Floor filter & Directory */}
              <section className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="m-0 text-sm font-extrabold uppercase tracking-wider text-[#4A3426]">
                    {queryText.trim()
                      ? `Matching Locations (${displayedList.length})`
                      : `${selectedFaculty.name} (${displayedList.length})`}
                  </h2>

                  {!queryText.trim() ? (
                    <div className="flex flex-wrap gap-1.5">
                      {FLOOR_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setFloorFilter(opt.key)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                            floorFilter === opt.key
                              ? 'bg-[#4A3426] border-[#4A3426] text-white'
                              : 'bg-white border-[#E3D3BC] text-[#6B5B4B] hover:bg-[#EFE2CC]/60'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {displayedList.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => handleSelectPlace(place)}
                      className="text-left bg-transparent border-none p-0 cursor-pointer group"
                    >
                      <Card className="p-4 flex items-center justify-between gap-3 transition-all group-hover:border-[#8B5E3C] group-hover:shadow-md">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="w-11 h-11 rounded-xl bg-[#EFE2CC] text-[#8B5E3C] inline-flex items-center justify-center flex-shrink-0">
                            <MapPin size={20} />
                          </span>
                          <div className="min-w-0">
                            <div className="text-base font-bold text-[#4A3426] truncate">
                              {place.name}
                            </div>
                            <div className="arabic-text text-xs font-bold text-[#C0703A] truncate">
                              {place.nameAr}
                            </div>
                            <div className="text-xs text-[#6B5B4B] mt-0.5 truncate">
                              {place.floor} · {place.room}
                            </div>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#FAF5EA] border border-[#EDE0CE] text-[11px] font-bold text-[#6B5B4B] flex-shrink-0">
                          {CATEGORY_LABELS[place.category]}
                        </span>
                      </Card>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
