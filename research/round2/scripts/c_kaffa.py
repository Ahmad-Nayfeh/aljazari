"""(c) tipping bucket (kaffa): half-boat vessel on an off-centre axle. 2-D wedge model of uniform width."""
import math, numpy as np
from aj import *
P = Tee('c_kaffa')

class Kaffa:
    """Side profile (bucket frame, theta=0): rear wall x=0 (y 0..H); floor from (0,0) rising to the lip (L,H).
    Width w. Pivot at (xp, yp). Empty-vessel mass mb with COM (xb, yb) (includes tail/counterweight).
    theta>0 = tipped forward (lip down)."""
    def __init__(s, L, H, w, xp, yp, mb, xb, yb, th_max=None):
        s.L, s.H, s.w, s.xp, s.yp, s.mb, s.xb, s.yb = L, H, w, xp, yp, mb, xb, yb
        s.alpha = math.atan2(H, L)
        s.th_max = th_max if th_max is not None else s.alpha + math.radians(20)
        s.poly = np.array([[0, 0], [L, H], [0, H]], float)   # rear-bottom, lip, rear-top
        s.cap = 0.5 * L * H * w
    def rot(s, pts, th):
        c, sn = math.cos(th), math.sin(th)
        p = np.atleast_2d(pts) - [s.xp, s.yp]
        return np.column_stack([p[:, 0] * c + p[:, 1] * sn, -p[:, 0] * sn + p[:, 1] * c])   # clockwise rotation by th
    @staticmethod
    def clip_below(poly, c):
        out = []
        n = len(poly)
        for i in range(n):
            a, b = poly[i], poly[(i + 1) % n]
            ina, inb = a[1] <= c, b[1] <= c
            if ina: out.append(a)
            if ina != inb:
                t = (c - a[1]) / (b[1] - a[1]); out.append(a + t * (b - a))
        return np.array(out)
    @staticmethod
    def area_centroid(p):
        if len(p) < 3: return 0.0, 0.0, 0.0
        x, y = p[:, 0], p[:, 1]; x1, y1 = np.roll(x, -1), np.roll(y, -1)
        cr = x * y1 - x1 * y; A = 0.5 * cr.sum()
        if abs(A) < 1e-15: return 0.0, 0.0, 0.0
        return abs(A), ((x + x1) * cr).sum() / (6 * A), ((y + y1) * cr).sum() / (6 * A)
    def water(s, V, th):
        """returns surface level c (pivot frame), centroid x, y, lip height, spill level"""
        pr = s.rot(s.poly, th)
        ylo, yhi = pr[:, 1].min(), pr[:, 1].max()
        target = V / s.w
        lo, hi = ylo, yhi
        for _ in range(60):
            mid = 0.5 * (lo + hi)
            if s.area_centroid(s.clip_below(pr, mid))[0] < target: lo = mid
            else: hi = mid
        c = 0.5 * (lo + hi)
        A, cx, cy = s.area_centroid(s.clip_below(pr, c))
        return c, cx, cy, pr[1, 1], min(pr[1, 1], pr[2, 1])
    def torque(s, V, th):
        """forward-tipping torque about the pivot (N m), static water."""
        c, cx, cy, _, _ = s.water(V, th)
        bx = s.rot([[s.xb, s.yb]], th)[0, 0]
        return G * (s.mb * bx + RHO * V * cx)
    def v_tip(s):
        return solve(lambda V: s.torque(V, 0.0), 1e-9, s.cap * 0.9999)

def simulate(k, Qin, t_end, dt=5e-4, Cw=0.62, I_b=None, damping=0.0, log=None):
    """dynamic: theta, omega, V. Water quasi-static in the rotated wedge. Pour over the lip as a sharp weir."""
    I_b = I_b if I_b is not None else k.mb * (0.04 ** 2)
    th = om = 0.0; V = 0.0; t = 0.0; ev = []; state = 'fill'
    while t < t_end:
        c, cx, cy, ylip, yspill = k.water(V, th)
        bx = k.rot([[k.xb, k.yb]], th)[0, 0]
        tau = G * (k.mb * bx + RHO * V * cx) - damping * om
        I = I_b + RHO * V * (cx * cx + cy * cy)
        om += tau / I * dt; th += om * dt
        if th <= 0.0:
            if state == 'return': ev.append(('back', t)); state = 'fill'
            th = 0.0; om = max(om, 0.0)
        if th >= k.th_max: th = k.th_max; om = min(om, 0.0)
        if state == 'fill' and th > 1e-3: ev.append(('tip', t, V)); state = 'pour'
        hw = c - yspill
        qout = (2 / 3) * Cw * k.w * math.sqrt(2 * G) * hw ** 1.5 if hw > 0 else 0.0
        qout = min(qout, V / dt)
        if state == 'pour' and V < 1e-7 and qout == 0: pass
        V += (Qin - qout) * dt
        if state == 'pour' and tau < 0 and om < 0: ev.append(('empty', t, V)); state = 'return'
        if log is not None and int(t / dt) % 20 == 0: log.append((t, th, V))
        t += dt
    return ev

# ---------- II.10: 100 dirhams (~300 g ~ 300 mL) every 450 s ----------
P('== II.10 design: tip at 300 mL, inflow 300 mL / 450 s')
L, H, w = 0.12, 0.06, 0.10            # RECONSTRUCTED vessel: capacity 360 mL
mb = 0.25                             # copper vessel + tail RECONSTRUCTED
xp, yp = 0.030, 0.010                 # pivot RECONSTRUCTED (near the rear, low)
k0 = Kaffa(L, H, w, xp, yp, mb, 0.02, 0.03)
xb = solve(lambda xb: Kaffa(L, H, w, xp, yp, mb, xb, 0.03).v_tip() - 300e-6, 0.0, xp - 1e-5)
k = Kaffa(L, H, w, xp, yp, mb, xb, 0.03)
Vt = k.v_tip(); c, cx, cy, ylip, _ = k.water(Vt, 0.0)
P(f'vessel L={L*100:.0f} H={H*100:.0f} w={w*100:.0f} cm (capacity {k.cap*1e6:.0f} mL), pivot x_p={xp*1e3:.0f} mm y_p={yp*1e3:.0f} mm, m_b={mb*1e3:.0f} g, COM x_b={xb*1e3:.2f} mm')
P(f'restoring moment m_b*(x_p-x_b) = {mb*(xp-xb)*1e5:.2f} g*cm*... = {mb*(xp-xb)*G*1e3:.2f} mN m; V_tip={Vt*1e6:.1f} mL; water level {(c+yp)*1e3:.1f} mm; water centroid {(cx+xp)*1e3:.1f} mm from the rear wall')
P(f'closed form check: y=H*sqrt(V/cap)={H*math.sqrt(Vt/k.cap)*1e3:.1f} mm; x_w=L*y/(3H)={L*H*math.sqrt(Vt/k.cap)/(3*H)*1e3:.1f} mm')
P(f'torque at V_tip-1 mL: {k.torque(Vt-1e-6,0)*1e3:+.3f} mN m; at V_tip+1 mL: {k.torque(Vt+1e-6,0)*1e3:+.3f} mN m; one 0.05 mL drop changes torque by {(k.torque(Vt+0.05e-6,0)-k.torque(Vt,0))*1e6:.1f} uN m')
P('snap action: torque (mN m) at V_tip+1 mL vs tilt angle (static water, no pouring):')
P('   ' + '  '.join(f'{math.degrees(th):4.0f}deg:{k.torque(Vt+1e-6,th)*1e3:+7.2f}' for th in np.radians([0, 2, 5, 10, 15, 20])))
P('sensitivities of V_tip:')
P(f'  dlnV/dln(restoring moment) = {dlog(lambda x: Kaffa(L,H,w,xp,yp,mb,xp-(xp-xb)*x,0.03).v_tip(), 1.0):+.3f}')
P(f'  dlnV/dln(x_p) at fixed x_b = {dlog(lambda x: Kaffa(L,H,w,xp*x,yp,mb,xb,0.03).v_tip(), 1.0, 1e-4):+.3f}  (1 mm of pivot shift = {(Kaffa(L,H,w,xp+0.001,yp,mb,xb,0.03).v_tip()-Vt)*1e6:+.1f} mL)')
P(f'  dlnV/dln(x_p) with COM moving with the pivot (x_p-x_b fixed) = {dlog(lambda x: Kaffa(L,H,w,xp*x,yp,mb,xb+xp*(x-1),0.03).v_tip(), 1.0, 1e-4):+.3f}')
P(f'  10 g rider moved 10 mm along the tail changes V_tip by {(Kaffa(L,H,w,xp,yp,mb,xb-0.010*0.010/mb,0.03).v_tip()-Vt)*1e6:+.1f} mL')
P('player parametrisation: pivot position x_p (coarse) and rider-weight moment mu = m_b (x_p - x_b) (fine):')
for xpp in [0.025, 0.030, 0.035]:
    row = []
    for mu in [1.0e-3, 1.5e-3, 2.0e-3, 2.5e-3, 3.0e-3]:
        try:
            kk = Kaffa(L, H, w, xpp, yp, mb, xpp - mu / mb, 0.03); row.append(f'{kk.v_tip()*1e6:5.0f}')
        except Exception: row.append('  -  ')
    P(f'  x_p={xpp*1e3:.0f} mm: V_tip(mL) for mu=1.0,1.5,2.0,2.5,3.0 g m: ' + ' '.join(row))
Q = 300e-6 / 450
log = []
ev = simulate(k, Q, 480.0, log=log)
P('dynamic run (Q=0.667 mL/s):', [(e[0], round(e[1], 3)) + ((round(e[2] * 1e6, 1),) if len(e) > 2 else ()) for e in ev])
tips = [e for e in ev if e[0] == 'tip']; emp = [e for e in ev if e[0] == 'empty']; back = [e for e in ev if e[0] == 'back']
if tips and emp and back:
    P(f'tip at {tips[0][1]:.2f} s with {tips[0][2]*1e6:.1f} mL; emptied to {emp[0][2]*1e6:.2f} mL after {emp[0][1]-tips[0][1]:.2f} s; back on its rest {back[0][1]-tips[0][1]:.2f} s after the tip')
    P(f'water arriving while tipped (lost to the wrong phase): {Q*(back[0][1]-tips[0][1])*1e6:.2f} mL = {Q*(back[0][1]-tips[0][1])/Vt*100:.2f} % of a charge')

# ---------- IV.1: 5 Baghdadi ratl in 3600 s ----------
P('\n== IV.1 bucket: 5 Baghdadi ratl in one hour')
for ratl, nm_ in [(RATL_BAGHDAD, 'Baghdadi 406 g (UNCERTAIN)'), (1.85, 'Damascus 1.85 kg (Hill)')]:
    V = 5 * ratl / RHO; Qb = V / 3600
    hb = 0.06
    d = math.sqrt(4 * Qb / (math.pi * 0.63 * math.sqrt(2 * G * hb)))
    P(f'  {nm_}: V={V*1e3:.2f} L, Q={Qb*1e6:.3f} mL/s; bleed orifice under {hb*100:.0f} cm head, Cd 0.63: d={d*1e3:.2f} mm; Weber rho v^2 d/sigma={RHO*2*G*hb*d/SIG:.1f}')
s = (5 * RATL_BAGHDAD / RHO / 300e-6) ** (1 / 3)
P(f'  geometric scaling of the II.10 vessel by {s:.2f}: L={L*s*100:.1f} H={H*s*100:.1f} w={w*s*100:.1f} cm; restoring moment scales as s^4 = x{s**4:.1f}')

# ---------- drip from a draining reservoir: unequal intervals ----------
P('\n== successive bucket intervals from a draining prismatic reservoir (orifice law Q ~ sqrt(head))')
def intervals(N, h_dead_over_h_tank, frac_used=1.0):
    """tank depth 1, orifice a distance h_dead below the tank floor; N buckets remove frac_used of the tank."""
    hd = h_dead_over_h_tank
    lev = [1 - frac_used * i / N for i in range(N + 1)]
    return [math.sqrt(lev[i] + hd) - math.sqrt(lev[i + 1] + hd) for i in range(N)]
P(' dead head/tank depth | t_last/t_first | first, last interval if the mean is 1800 s (N=15, whole tank used)')
for hd in [0.0, 0.1, 0.25, 0.5, 1, 2, 4, 10]:
    iv = intervals(15, hd); mean = sum(iv) / 15
    P(f'   {hd:5.2f}              {iv[-1]/iv[0]:6.2f}        {iv[0]/mean*1800:6.0f} s  {iv[-1]/mean*1800:6.0f} s')
P(' II.10 (mean 450 s), N=8 servings from one tank:')
for hd in [0.0, 0.5, 2, 5]:
    iv = intervals(8, hd); mean = sum(iv) / 8
    P(f'   dead head {hd:4.1f} x depth: intervals {" ".join(f"{x/mean*450:.0f}" for x in iv)} s')
P(' approximate rule: t_last/t_first ~ sqrt((h_tank+h_dead)/h_dead) for small steps; to keep the spread under 10 % the orifice must sit ~4.8 tank-depths below the tank floor:', f'{math.sqrt((1+4.8)/4.8):.3f}')
# II.4 reservoir numbers
side = 3 * SPAN
for depth in [0.04, 0.08, 0.125]:
    Vres = side * side * depth; Vb = Vres / 15
    P(f' II.4 platform reservoir 3 sp square x {depth*100:.1f} cm (depth RECONSTRUCTED): {Vres*1e3:.1f} L, bucket {Vb*1e3:.2f} L, mean drip {Vb/1800*1e6:.2f} mL/s; with the orifice 25 cm below the floor: t_last/t_first = {intervals(15, 0.25/depth)[-1]/intervals(15, 0.25/depth)[0]:.3f}')
