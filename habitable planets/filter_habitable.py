"""
Filters exoplanet data for potentially habitable planets using all available
criteria except equilibrium temperature (pl_eqt / pl_eqt_computed).

Habitability criteria applied
------------------------------
1. Planet radius      : 0.5 – 2.5 Earth radii  (rocky / super-Earth range)
2. Planet mass        : 0.1 – 10  Earth masses  (retains atmosphere, avoids gas giant)
3. Orbital semi-major axis (habitable zone):
     Stellar luminosity estimated from Stefan-Boltzmann law:
       L = (st_rad)^2 * (st_teff / 5778)^4   [solar units]
     Conservative HZ  :  0.95 * sqrt(L)  AU  <  pl_orbsmax  <  1.37 * sqrt(L)  AU
4. Host-star temperature : 3700 – 7200 K  (K to early-F type; long-lived, stable)
5. Host-star mass        : 0.5  – 1.5  solar masses
6. Stellar metallicity   : >= -0.5 dex   (sufficient heavy elements for rocky planets)

Rows are included only when every required field for a criterion is present.
Rows where a required field is missing are skipped for that criterion but kept
if all other present criteria pass (i.e. missing data is never a hard exclude).
"""

import csv
import math
import os

DATA_PATH = os.path.join(
    os.path.dirname(__file__),
    "..",
    "design exercise",
    "exoplanets.csv",
)

# ── thresholds ────────────────────────────────────────────────────────────────
RADIUS_MIN,  RADIUS_MAX  = 0.5,  2.5    # Earth radii
MASS_MIN,    MASS_MAX    = 0.1,  10.0   # Earth masses
TEFF_MIN,    TEFF_MAX    = 3700, 7200   # Kelvin (stellar)
MASS_ST_MIN, MASS_ST_MAX = 0.5,  1.5   # Solar masses
MET_MIN                  = -0.5         # dex [Fe/H]
HZ_INNER_K               = 0.95        # AU per sqrt(L_sun)
HZ_OUTER_K               = 1.37        # AU per sqrt(L_sun)
SOLAR_TEFF               = 5778.0      # Kelvin


def _float(val):
    """Return float or None for empty / non-numeric strings."""
    try:
        return float(val)
    except (ValueError, TypeError):
        return None


def stellar_luminosity(st_rad, st_teff):
    """Estimate luminosity in solar units from radius and effective temperature."""
    if st_rad is None or st_teff is None:
        return None
    return (st_rad ** 2) * ((st_teff / SOLAR_TEFF) ** 4)


def habitable_zone(luminosity):
    """Return (inner_AU, outer_AU) of the conservative habitable zone."""
    if luminosity is None or luminosity <= 0:
        return None, None
    sqrt_l = math.sqrt(luminosity)
    return HZ_INNER_K * sqrt_l, HZ_OUTER_K * sqrt_l


def passes_criteria(row):
    """
    Return (True, []) if the planet passes all criteria for which data exists,
    or (False, [reasons]) listing which criteria failed.
    """
    failures = []

    # 1. Planet radius
    pl_rade = _float(row.get("pl_rade"))
    if pl_rade is not None:
        if not (RADIUS_MIN <= pl_rade <= RADIUS_MAX):
            failures.append(
                f"radius {pl_rade:.2f} Re outside [{RADIUS_MIN}, {RADIUS_MAX}]"
            )

    # 2. Planet mass
    pl_bmasse = _float(row.get("pl_bmasse"))
    if pl_bmasse is not None:
        if not (MASS_MIN <= pl_bmasse <= MASS_MAX):
            failures.append(
                f"mass {pl_bmasse:.2f} Me outside [{MASS_MIN}, {MASS_MAX}]"
            )

    # 3. Orbital semi-major axis vs habitable zone
    pl_orbsmax = _float(row.get("pl_orbsmax"))
    st_rad     = _float(row.get("st_rad"))
    st_teff    = _float(row.get("st_teff"))
    lum = stellar_luminosity(st_rad, st_teff)
    hz_inner, hz_outer = habitable_zone(lum)

    if pl_orbsmax is not None and hz_inner is not None:
        if not (hz_inner <= pl_orbsmax <= hz_outer):
            failures.append(
                f"orbit {pl_orbsmax:.4f} AU outside HZ "
                f"[{hz_inner:.4f}, {hz_outer:.4f}] AU"
            )

    # 4. Stellar effective temperature
    if st_teff is not None:
        if not (TEFF_MIN <= st_teff <= TEFF_MAX):
            failures.append(
                f"stellar Teff {st_teff:.0f} K outside [{TEFF_MIN}, {TEFF_MAX}]"
            )

    # 5. Stellar mass
    st_mass = _float(row.get("st_mass"))
    if st_mass is not None:
        if not (MASS_ST_MIN <= st_mass <= MASS_ST_MAX):
            failures.append(
                f"stellar mass {st_mass:.2f} M☉ outside [{MASS_ST_MIN}, {MASS_ST_MAX}]"
            )

    # 6. Stellar metallicity
    st_met = _float(row.get("st_met"))
    if st_met is not None:
        if st_met < MET_MIN:
            failures.append(f"metallicity {st_met:.2f} dex below {MET_MIN}")

    return len(failures) == 0, failures


def load_and_filter(path):
    habitable = []
    total = 0
    with open(path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            total += 1
            passed, _ = passes_criteria(row)
            if passed:
                habitable.append(row)
    return habitable, total


def print_results(habitable, total):
    print(f"\nHabitable planet candidates (excl. temperature criterion)")
    print(f"{'─' * 60}")
    print(f"Total planets scanned : {total}")
    print(f"Candidates found      : {len(habitable)}")
    print(f"{'─' * 60}\n")

    cols = ["pl_name", "hostname", "pl_rade", "pl_bmasse",
            "pl_orbsmax", "st_teff", "st_mass", "st_met", "disc_year"]

    header = (
        f"{'Planet':<35} {'Host star':<25} {'R(Re)':>6} {'M(Me)':>7} "
        f"{'a(AU)':>7} {'T*(K)':>7} {'M*(M☉)':>7} {'[Fe/H]':>7} {'Year':>5}"
    )
    print(header)
    print("─" * len(header))

    for row in sorted(habitable, key=lambda r: r["pl_name"]):
        def fmt(key, w, decimals=2):
            v = _float(row.get(key))
            return f"{v:.{decimals}f}".rjust(w) if v is not None else "N/A".rjust(w)

        print(
            f"{row['pl_name']:<35} {row['hostname']:<25}"
            f"{fmt('pl_rade',   6)}"
            f"{fmt('pl_bmasse', 7)}"
            f"{fmt('pl_orbsmax',7, 4)}"
            f"{fmt('st_teff',   7, 0)}"
            f"{fmt('st_mass',   7)}"
            f"{fmt('st_met',    7)}"
            f"{str(row.get('disc_year','')).rjust(5)}"
        )


if __name__ == "__main__":
    # Load the dataset, apply habitability filters, and print a summary table.
    data_path = os.path.normpath(DATA_PATH)
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Data file not found: {data_path}")

    habitable, total = load_and_filter(data_path)
    print_results(habitable, total)
