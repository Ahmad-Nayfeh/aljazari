"""Common constants and hydraulic helpers for round-2 reconstructions (al-Jazari).
Python stdlib + numpy. All SI units."""
import math
import numpy as np

G = 9.81; RHO = 1000.0; NU = 1.0e-6; SIG = 0.0728; RHO_AIR = 1.204
# Hill's unit values (approximate), see A_history.md section 2 header
SPAN = 0.25; FITR = 0.16; FINGER = 0.02; FINGERLEN = 0.04; DIRHAM = 0.003; CUBIT = 0.50
RATL_BAGHDAD = 0.40625   # kg; 130 dirham x 3.125 g (Hinz) -- UNCERTAIN, not in Hill

# ---------- discharge coefficient models ----------
def cd_merritt(Re):
    """Wu, Burton & Schoenau (2002) fit to Merritt's (1967) sharp-edged curve.
    Re = (Q/a) d / nu  (actual mean velocity in the hole)."""
    s = math.sqrt(max(Re, 0.0))
    return 0.61 * (1 + 1.07 * math.exp(-0.126 * s) - 2.07 * math.exp(-0.246 * s))

def cd_lichtarowicz(Reh, ld):
    """Long orifice (l/d 2..10), Lichtarowicz, Duggins & Markland 1965.
    Constants RECALLED, not verified from a fetched page -> UNCERTAIN.
    Reh = sqrt(2 g h) d / nu (ideal velocity)."""
    cdu = 0.827 - 0.0085 * ld
    inv = 1 / cdu + 20.0 / Reh * (1 + 2.25 * ld) - 0.005 * ld / (1 + 7.5 * (math.log10(0.00015 * Reh)) ** 2)
    return 1 / inv

# game fit (only + - * / sqrt): Cd as function of x = sqrt(Reh), Reh = d*sqrt(2 g h)/nu
GAME_FIT = [0.0, 0.0, 0.0, 0.0, 1.0]   # a,b,c,d,e ; written by p2_cd.py to out/cd_fit.txt
try:
    import os
    _f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'cd_fit.txt')
    with open(_f) as fh:
        GAME_FIT = [float(v) for v in fh.read().split()]
except Exception:
    pass

def cd_game(Reh):
    """Cd = 0.61 x (x^2+a x+b)/(x^3+c x^2+d x+e), x = sqrt(Reh). Only + - * / sqrt."""
    x = math.sqrt(max(Reh, 0.0))
    a, b, c, d, e = GAME_FIT
    return 0.61 * x * (x * x + a * x + b) / (x * x * x + c * x * x + d * x + e)

def cd_merritt_from_head(d, h):
    """Solve Cd for given hole d and head h with the Merritt/Wu curve (fixed point)."""
    Reh = d * math.sqrt(2 * G * max(h, 0.0)) / NU
    cd = 0.61
    for _ in range(200):
        new = cd_merritt(cd * Reh)
        if abs(new - cd) < 1e-12:
            break
        cd = 0.5 * cd + 0.5 * new
    return cd

def make_cd(model):
    """model: float (constant) | 'merritt' | 'game' | ('lich', l_over_d). returns f(d,h)."""
    if isinstance(model, (int, float)):
        return lambda d, h: float(model)
    if model == 'merritt':
        return cd_merritt_from_head
    if model == 'game':
        return lambda d, h: cd_game(d * math.sqrt(2 * G * max(h, 0.0)) / NU)
    if isinstance(model, tuple) and model[0] == 'lich':
        return lambda d, h: cd_lichtarowicz(max(d * math.sqrt(2 * G * max(h, 1e-12)) / NU, 1.0), model[1])
    raise ValueError(model)

def area(d):
    return math.pi * d * d / 4

def q_orifice(d, h, model=0.61):
    return make_cd(model)(d, h) * area(d) * math.sqrt(2 * G * max(h, 0.0))

def h_cap(d):
    return 4 * SIG / (RHO * G * d)

# ---------- shapes ----------
def hemi_V(y, R):
    y = min(max(y, 0.0), R)
    return math.pi * y * y * (R - y / 3)

def hemi_y(V, R):
    lo, hi = 0.0, R
    for _ in range(80):
        mid = 0.5 * (lo + hi)
        if hemi_V(mid, R) < V:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)

def sink_hemi(R, m, d, model=0.61, n=4000, extra_load=None, history=False, V0=0.0):
    """Hemispherical sinking bowl, quasi-static. m = effective mass (kg).
    extra_load(z_fraction)->kg optional extra mass as bowl descends.
    Returns T (s) [and history arrays t, draft D, inside depth z, head h]."""
    cdf = make_cd(model)
    a = area(d)
    Vb = 2 / 3 * math.pi * R ** 3
    Vend = Vb - m / RHO
    T = 0.0
    ts, Ds, zs, hs = [], [], [], []
    dV = (Vend - V0) / n
    for i in range(n):
        Vw = V0 + (i + 0.5) * dV
        z = hemi_y(Vw, R)
        D = hemi_y(Vw + m / RHO, R)
        h = D - z
        q = cdf(d, h) * a * math.sqrt(2 * G * h)
        if history:
            ts.append(T + 0.5 * dV / q); Ds.append(D); zs.append(z); hs.append(h)
        T += dV / q
    if history:
        return T, np.array(ts), np.array(Ds), np.array(zs), np.array(hs)
    return T

def sink_cyl(A, H, m, d, model=0.61):
    cdf = make_cd(model)
    h0 = m / (RHO * A)
    q = cdf(d, h0) * area(d) * math.sqrt(2 * G * h0)
    return (A * H - m / RHO) / q, h0, q

def solve(f, lo, hi, tol=1e-12, it=200):
    flo = f(lo)
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
        if hi - lo < tol * max(1.0, abs(mid)):
            break
    return 0.5 * (lo + hi)

def dlog(f, x, eps=1e-4):
    """d ln f / d ln x by central difference."""
    return (math.log(f(x * (1 + eps))) - math.log(f(x * (1 - eps)))) / (math.log(1 + eps) - math.log(1 - eps))

class Tee:
    """print to stdout and to out/<name>.txt"""
    def __init__(self, name):
        import os
        self.f = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', name + '.txt'), 'w')
    def __call__(self, *a):
        s = ' '.join(str(x) for x in a)
        print(s); self.f.write(s + '\n')
