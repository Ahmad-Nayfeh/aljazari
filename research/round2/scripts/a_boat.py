"""(a) VI.5 boat that sinks in one equal hour and whistles."""
import math
from aj import *
P = Tee('a_boat')
# TEXT: brass, flat floor, vertical sides, 1.5 span long, sinks in 3600 s, hem of tunic slightly below rim,
#       sailor sinks only to shoulders.  Everything else RECONSTRUCTED.
Lb = 1.5 * SPAN            # 0.375 m  TEXT
W = 0.12                   # beam RECONSTRUCTED ("appropriate width")
cw = 0.75                  # waterplane coefficient (pointed ends) RECONSTRUCTED
A = cw * Lb * W
H = 0.060                  # side height RECONSTRUCTED
t_sheet = 0.001            # 1 mm brass RECONSTRUCTED
rho_brass = 8500.0
perim = 2.1 * Lb           # perimeter of boat-shaped plan, approx
m_hull = (A + perim * H) * t_sheet * rho_brass
m_sailor = 0.20            # copper figure, oar, whistle RECONSTRUCTED
m = m_hull + m_sailor
P(f'A={A*1e4:.1f} cm2, H={H*100:.1f} cm, hull {m_hull*1e3:.0f} g + sailor {m_sailor*1e3:.0f} g -> m={m*1e3:.0f} g; capacity A*H={A*H*1e6:.0f} mL')
T_target = 3600.0
for model in [0.61, 'merritt']:
    d = solve(lambda d: sink_cyl(A, H, m, d, model)[0] - T_target, 0.2e-3, 5e-3)
    T, h0, q = sink_cyl(A, H, m, d, model)
    Reh = d * math.sqrt(2 * G * h0) / NU
    P(f'model={model}: h0={h0*1e3:.2f} mm, V_fill={(A*H-m/RHO)*1e6:.0f} mL, Q={q*1e6:.4f} mL/s, d={d*1e3:.3f} mm, Reh={Reh:.0f}, Cd={make_cd(model)(d,h0):.3f}, h_cap(dry)={h_cap(d)*1e3:.1f} mm, descent speed {q/A*1e6:.2f} um/s')
d_nom = solve(lambda d: sink_cyl(A, H, m, d, 'merritt')[0] - T_target, 0.2e-3, 5e-3)
# sensitivities d ln T / d ln x  (constant Cd and Merritt)
P('\nsensitivities dlnT/dlnx  [const Cd | Merritt Cd(Re)]')
for name, f in [('d (hole diameter)', lambda x, mod: sink_cyl(A, H, m, d_nom * x, mod)[0]),
                ('m (total mass)', lambda x, mod: sink_cyl(A, H, m * x, d_nom, mod)[0]),
                ('H (side height)', lambda x, mod: sink_cyl(A, H * x, m, d_nom, mod)[0]),
                ('A (waterplane)', lambda x, mod: sink_cyl(A * x, H, m, d_nom, mod)[0])]:
    P(f'  {name:20s} {dlog(lambda x: f(x, 0.61), 1.0):+.3f} | {dlog(lambda x: f(x, "merritt"), 1.0):+.3f}')
P('  Cd                   -1 ; nu (temperature) via Cd(Re): ', end_ := '')
import aj
T1 = sink_cyl(A, H, m, d_nom, 'merritt')[0]
aj.NU = 0.80e-6   # 30 C
T2 = sink_cyl(A, H, m, d_nom, 'merritt')[0]
aj.NU = 1.31e-6   # 10 C
T3 = sink_cyl(A, H, m, d_nom, 'merritt')[0]
aj.NU = 1.0e-6
P(f'  T(20C)={T1:.0f} s, T(30C, nu=0.80e-6)={T2:.0f} s, T(10C, nu=1.31e-6)={T3:.0f} s')
P('\ncombos: hole for 3600 s (Merritt) vs mass and beam')
for Wb in [0.10, 0.12, 0.15]:
    for mm in [0.6, 0.9, 1.2]:
        Ab = cw * Lb * Wb
        if mm >= RHO * Ab * H: P(f'  W={Wb*100:.0f} cm m={mm:.1f} kg: does not float'); continue
        dd = solve(lambda d: sink_cyl(Ab, H, mm, d, 'merritt')[0] - T_target, 0.2e-3, 5e-3)
        h0 = mm / (RHO * Ab)
        P(f'  W={Wb*100:.0f} cm m={mm:.1f} kg: h0={h0*1e3:.1f} mm, freeboard at start {(H-h0)*1e3:.1f} mm, d={dd*1e3:.3f} mm, Reh={dd*math.sqrt(2*G*h0)/NU:.0f}, h_cap={h_cap(dd)*1e3:.0f} mm')
# forward validation numbers
for dd in [0.8e-3, 0.9e-3, 1.0e-3, 1.2e-3]:
    P(f'  forward: d={dd*1e3:.1f} mm -> T={sink_cyl(A,H,m,dd,0.61)[0]:.1f} s (Cd=0.61), {sink_cyl(A,H,m,dd,"merritt")[0]:.1f} s (Merritt)')

# ---- whistle: air trapped under the tunic ----
P('\n== whistle')
r_t = 0.025                # tunic radius RECONSTRUCTED
A_t = math.pi * r_t ** 2
hem = H - 0.005            # hem 5 mm below rim (TEXT: "slightly below the rim")
shoulder = 0.13            # shoulder height above floor RECONSTRUCTED
Lt = shoulder - hem        # air column
V_air = A_t * Lt
d_w = 1.5e-3; Cw = 0.7     # whistle windway RECONSTRUCTED; Cw UNCERTAIN
A_w = area(d_w)
P(f'tunic air column {Lt*100:.1f} cm x {A_t*1e4:.1f} cm2 = {V_air*1e6:.0f} mL; buoyancy of trapped air {RHO*G*V_air:.2f} N vs submerged weight {m*G*(1-RHO/rho_brass):.2f} N')
# before foundering: air displaced only by slow rise of water in the hull above the hem
q = sink_cyl(A, H, m, d_nom, 'merritt')[2]
v_slow = (q / A) * A_t / (Cw * A_w)
P(f'before foundering: air speed in windway {v_slow*1e3:.2f} mm/s  -> silent (threshold ~10 m/s)')
# after foundering (boat on tub floor, water surface at shoulders): Delta p = rho g y, y = remaining air column
p0 = RHO * G * Lt
v0 = math.sqrt(2 * p0 / RHO_AIR)
Tfull = 2 * A_t / (Cw * A_w) * math.sqrt(Lt * RHO_AIR / (2 * RHO * G))
p_min = 60.0                               # sounding threshold (recorder data, 59 Pa) see Part 2
y_min = p_min / (RHO * G)
t_sound = Tfull * (1 - math.sqrt(y_min / Lt))
P(f'after foundering: p0={p0:.0f} Pa ({Lt*1e3:.0f} mm water), jet speed {v0:.1f} m/s, initial air flow {Cw*A_w*v0*1e6:.1f} mL/s')
P(f'time for water to fill the tunic T={Tfull:.2f} s; audible (p>60 Pa, y>{y_min*1e3:.1f} mm) for {t_sound:.2f} s')
P(f'dlnT_whistle: d_w -2, Lt +0.5, tunic area +1.  With d_w=1.0 mm: {Tfull*(1.5/1.0)**2:.1f} s; d_w=2.5 mm: {Tfull*(1.5/2.5)**2:.1f} s')
# fall time of the foundered boat to the tub floor: drop = shoulder - H
drop = shoulder - H
Wsub = m * G * (1 - RHO / rho_brass) - RHO * G * V_air
m_eff = m + RHO * A * H * 1.0 + 0.5 * RHO * A * 0.05   # hull + contained water + rough added mass
t_fall = math.sqrt(2 * drop * m_eff / Wsub)
P(f'founder: net weight {Wsub:.2f} N on ~{m_eff:.2f} kg -> {drop*100:.0f} cm drop in ~{t_fall:.2f} s (no drag; real ~2x)')
P(f'tub water depth must be {shoulder*100:.0f} cm +- ~1 cm (shoulders); deeper by >{(0.16-shoulder)*100:.0f} cm floods the whistle (head at 16 cm)')
