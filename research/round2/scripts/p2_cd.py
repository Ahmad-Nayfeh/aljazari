"""Part 2(1) and Part 3: Cd(Re) for small sharp-edged orifices, game fit, Saxon-bowl data check."""
import math, numpy as np
import aj
from aj import *
P = Tee('p2_cd')

P('== Merritt (1967) curve as fitted by Wu, Burton & Schoenau 2002: Cd=0.61(1+1.07e^-0.126s-2.07e^-0.246s), s=sqrt(Re), Re=(Q/a)d/nu')
P(' Re      Cd     | Reh=Re/Cd')
for Re in [1, 4, 10, 25, 50, 100, 121, 200, 300, 500, 700, 1000, 1500, 2000, 3000, 5000, 10000]:
    cd = cd_merritt(Re); P(f'{Re:6d}  {cd:.4f}  | {Re/cd:9.1f}')
# laminar slope
P('laminar slope dCd/dsqrt(Re) at 0 =', round(0.61 * (-1.07 * 0.126 + 2.07 * 0.246), 4), ' (Wu Table 1: delta=0.23; Merritt quotes ~0.2)')
smax = max(np.linspace(1, 60, 5901), key=lambda s: cd_merritt(s * s))
P(f'maximum Cd = {cd_merritt(smax*smax):.4f} at sqrt(Re)={smax:.2f} (Re={smax*smax:.0f})')

# ---- game fit in x = sqrt(Reh): Cd = c x (x+p)/(x^2+q x+r) ----
Reh_grid = np.exp(np.linspace(math.log(20), math.log(1e5), 400))
def cd_true(Reh):
    cd = 0.61
    for _ in range(300):
        cd = 0.5 * cd + 0.5 * cd_merritt(cd * Reh)
    return cd
target = np.array([cd_true(r) for r in Reh_grid])
xg = np.sqrt(Reh_grid)
def model(par, x):
    a, b, c, d, e = par
    return 0.61 * x * (x * x + a * x + b) / (x * x * x + c * x * x + d * x + e)
def err(par):
    den = xg ** 3 + par[2] * xg ** 2 + par[3] * xg + par[4]
    xs = np.linspace(0, 400, 4001); dens = xs ** 3 + par[2] * xs ** 2 + par[3] * xs + par[4]
    if np.min(dens) <= 1e-6 or par[4] <= 0:
        return 1e9
    return float(np.max(np.abs(model(par, xg) - target)))
def nm(f, x0, step, it=6000):
    n = len(x0); S = [np.array(x0, float)]
    for i in range(n):
        y = np.array(x0, float); y[i] += step[i]; S.append(y)
    F = [f(s) for s in S]
    for _ in range(it):
        o = np.argsort(F); S = [S[i] for i in o]; F = [F[i] for i in o]
        c = sum(S[:-1]) / n
        xr = c + (c - S[-1]); fr = f(xr)
        if fr < F[0]:
            xe = c + 2 * (c - S[-1]); fe = f(xe)
            if fe < fr: S[-1], F[-1] = xe, fe
            else: S[-1], F[-1] = xr, fr
        elif fr < F[-2]:
            S[-1], F[-1] = xr, fr
        else:
            xc = c + 0.5 * (S[-1] - c); fc = f(xc)
            if fc < F[-1]: S[-1], F[-1] = xc, fc
            else:
                S = [S[0]] + [S[0] + 0.5 * (s - S[0]) for s in S[1:]]; F = [f(s) for s in S]
    return S[0], F[0]
best = None
rng = np.random.default_rng(1)
for k in range(40):
    p0 = rng.uniform([0, 0, 0, 0, 10], [30, 300, 30, 400, 3000])
    par, e = nm(err, p0, (3, 30, 3, 40, 300))
    par, e = nm(err, par, (1, 10, 1, 10, 50))
    if best is None or e < best[1]: best = (par, e)
par, e = best
P(f'\n== game fit Cd = 0.61*x*(x^2+a*x+b)/(x^3+c*x^2+d*x+e), x=sqrt(Reh), Reh=d*sqrt(2 g h)/nu')
P('a,b,c,d,e =', ' '.join(f'{v:.4f}' for v in par), f' max abs error {e:.4f} over Reh 20..1e5')
pr = [round(float(v), 2) for v in par]
P('rounded:', pr, f' max abs error {err(pr):.4f}')
open('out/cd_fit.txt', 'w').write(' '.join(str(v) for v in pr) + '\n')
aj.GAME_FIT = pr
P(' Reh     Cd_Merritt  Cd_game   Cd_Lich(l/d=2)  Cd_Lich(l/d=4)')
for Reh in [50, 100, 200, 300, 500, 700, 1000, 1500, 2000, 3000, 5000, 10000, 30000]:
    P(f'{Reh:6d}   {cd_true(Reh):.4f}     {aj.cd_game(Reh):.4f}    {cd_lichtarowicz(Reh,2):.4f}          {cd_lichtarowicz(Reh,4):.4f}')

# ---- capillary numbers ----
P('\n== capillary heads h=4 sigma/(rho g d) (dry start, upper bound); Bond number of tube; Bretherton limit')
for d in [0.5e-3, 0.8e-3, 1e-3, 1.2e-3, 1.5e-3, 2e-3, 3e-3]:
    P(f'd={d*1e3:.1f} mm  h_cap={h_cap(d)*1e3:.1f} mm')
dB = 2 * math.sqrt(0.842 * SIG / (RHO * G))
P(f'Bretherton: bubble cannot rise in a vertical water-filled tube if rho g r^2/sigma < 0.842 -> d < {dB*1e3:.2f} mm')

# ---- Li et al. 2023 (Physics and Engineering 33(1)) cylindrical 3D-printed bowls: implied Cd ----
P('\n== Li et al. 2023 cylindrical Saxon bowls: M(g) R r D H (mm), t_theory(ideal) t_exp (s); our model and implied Cd')
data = [(25.3, 20, 4, 3.2, 33, 1.55, 1.95), (36.8, 25, 5, 3.4, 35, 1.63, 2.04), (59.9, 32, 6, 3.7, 40, 2.01, 2.51),
        (94.9, 38, 7, 4.2, 47, 2.41, 3.62), (140.9, 45, 9, 4.5, 55, 2.32, 2.61), (140.8, 45, 10, 4.5, 55, 1.90, 2.16),
        (222.9, 55, 8, 4.9, 65, 4.87, 6.99), (223.1, 55, 4, 4.9, 65, 19.27, 25.47)]
for M, R, r, D, H, tth, tex in data:
    M *= 1e-3; R *= 1e-3; r *= 1e-3; D *= 1e-3; H *= 1e-3
    Ao = math.pi * (R + D) ** 2; Ai = math.pi * R * R
    h_out = M / (RHO * Ao)                       # initial draft
    # quasi-static: outer draft Dd, inner depth z: rho*Ao*Dd = M + rho*Ai*z ; head = Dd - (z + D)  (floor thickness D)
    # sink when Dd = H + D (outer height).  integrate with Cd=1
    n = 4000; z_end = (RHO * Ao * (H + D) - M) / (RHO * Ai); z_end = min(z_end, H)
    T = 0.0
    for i in range(n):
        z = (i + 0.5) * z_end / n
        Dd = (M + RHO * Ai * z) / (RHO * Ao)
        h = Dd - z                                # pressure difference across floor hole (hole through floor)
        T += Ai * (z_end / n) / (math.pi * r * r * math.sqrt(2 * G * max(h, 1e-9)))
    Reh = 2 * r * math.sqrt(2 * G * h_out) / NU
    P(f'M={M*1e3:6.1f} g 2r={2*r*1e3:4.0f} mm L/d={D/(2*r):.2f}: t_ideal(ours)={T:6.2f} s (paper {tth}); t_exp={tex}; implied Cd={T/tex:.2f}; (paper ratio {tth/tex:.2f}); Reh~{Reh:.0f}')
