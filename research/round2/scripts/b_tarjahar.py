"""(b) hemispherical tarjahar of I.4: sinks in 1800 s, carries a ~90 g ball, domed deck with whistle."""
import math, numpy as np
from aj import *
P = Tee('b_tarjahar')
rho_brass = 8500.0
m_ball = 30 * DIRHAM; m_cw = 5 * DIRHAM          # TEXT
def bowl_mass(R, t=0.0008):
    shell = 2 * math.pi * R * R * t * rho_brass          # beaten brass hemisphere RECONSTRUCTED thickness
    deck = math.pi * (0.85 * R) ** 2 * 0.0004 * 8900 + 2 * math.pi * 0.85 * R * FINGER * 0.0004 * 8900  # light copper cover, rim 1 F (TEXT)
    fittings = 0.040                                      # whistle, staples, onyx, lug RECONSTRUCTED
    return shell, deck, fittings
P('R(cm) shell deck fit | m_eff(g)  D0(mm) h_start->h_end (mm)  V_end(mL)  d(1800 s) Cd=0.61 | Merritt | Reh range')
for R in [0.08, 0.09, 0.10, 0.11, 0.12, 0.13]:
    sh, dk, ft = bowl_mass(R)
    m = sh + dk + ft + m_ball - m_cw
    T, t, D, z, h = sink_hemi(R, m, 1.5e-3, 0.61, history=True)
    d1 = solve(lambda d: sink_hemi(R, m, d, 0.61, n=800) - 1800, 0.3e-3, 6e-3)
    d2 = solve(lambda d: sink_hemi(R, m, d, 'merritt', n=800) - 1800, 0.3e-3, 6e-3)
    P(f'{R*100:4.0f}  {sh*1e3:5.0f} {dk*1e3:4.0f} {ft*1e3:3.0f} | {m*1e3:6.0f}   {hemi_y(m/RHO,R)*1e3:5.1f}  {h[0]*1e3:5.1f} -> {h[-1]*1e3:5.1f}      {(2/3*math.pi*R**3-m/RHO)*1e6:6.0f}    {d1*1e3:.3f} | {d2*1e3:.3f} | {d2*math.sqrt(2*G*h[-1])/NU:.0f}-{d2*math.sqrt(2*G*h[0])/NU:.0f}')

# ---- reference bowl ----
R = 0.11
sh, dk, ft = bowl_mass(R)
m_bowl = sh + dk + ft
m = m_bowl + m_ball - m_cw
d_ref = solve(lambda d: sink_hemi(R, m, d, 'merritt') - 1800, 0.3e-3, 6e-3)
T, t, D, z, h = sink_hemi(R, m, d_ref, 'merritt', history=True)
P(f'\nreference: R={R*100:.0f} cm, m_bowl={m_bowl*1e3:.0f} g, +ball 90 g -string 15 g -> m={m*1e3:.0f} g, d={d_ref*1e3:.3f} mm, T={T:.1f} s')
P(' t(s)  draft D(mm)  inside z(mm)  head h(mm)  rim above water(mm)  Q(mL/s)')
for tt in [0, 240, 480, 720, 960, 1200, 1440, 1680, 1800]:
    i = min(np.searchsorted(t, tt), len(t) - 1)
    q = make_cd('merritt')(d_ref, h[i]) * area(d_ref) * math.sqrt(2 * G * h[i])
    P(f'{tt:5d}   {D[i]*1e3:6.1f}      {z[i]*1e3:6.1f}       {h[i]*1e3:5.1f}        {(R-D[i])*1e3:6.1f}           {q*1e6:.3f}')
P(f'bowl (and riding ball) descends {(D[-1]-D[0])*1e3:.1f} mm in the half hour; descent in first/last 4 min: {(D[np.searchsorted(t,240)]-D[0])*1e3:.1f} / {(D[-1]-D[np.searchsorted(t,1560)])*1e3:.1f} mm')
np.save('out/b_ref_hist.npy', np.vstack([t, D, z, h]))
open('out/b_ref.txt', 'w').write(f'{R} {m_bowl} {m} {d_ref}\n')
# ---- effect of the riding ball, string, chain weight, wall buoyancy ----
P('\neffects on T (same hole, Merritt):')
for name, mm in [('no riding ball, no string', m_bowl), ('ball 90 g, no counterweight', m_bowl + m_ball), ('ball + 5-dirham counterweight (TEXT)', m),
                 ('+10 g chain weight carried', m + 0.010), ('+30 g chain weight carried', m + 0.030),
                 ('+100 g (serpent hanging on chain)', m + 0.100),
                 ('wall buoyancy (shell*(1-1/8.5))', m - sh / 8.5)]:
    Tm = sink_hemi(R, mm, d_ref, 'merritt')
    P(f'  {name:40s} m={mm*1e3:6.0f} g  T={Tm:7.1f} s ({(Tm/1800-1)*100:+.1f} %)')
P('sensitivities dlnT/dlnx (Merritt | const):')
for name, f in [('d', lambda x, mo: sink_hemi(R, m, d_ref * x, mo, n=1500)), ('m', lambda x, mo: sink_hemi(R, m * x, d_ref, mo, n=1500)),
                ('R', lambda x, mo: sink_hemi(R * x, m, d_ref, mo, n=1500))]:
    P(f'  {name}: {dlog(lambda x: f(x, "merritt"), 1.0, 1e-3):+.3f} | {dlog(lambda x: f(x, 0.61), 1.0, 1e-3):+.3f}')
P(f'dry-start check: h_cap({d_ref*1e3:.2f} mm)={h_cap(d_ref)*1e3:.1f} mm vs start head {h[0]*1e3:.1f} mm, end head {h[-1]*1e3:.1f} mm')
# 24-min ghati with the same bowl
d24 = solve(lambda d: sink_hemi(R, m, d, 'merritt', n=800) - 1440, 0.3e-3, 6e-3)
P(f'same bowl as a 24-min ghati: d={d24*1e3:.3f} mm')

# ---- deck air and whistle ----
P('\n== deck air / whistle')
r_c = 0.85 * R; t_rim = FINGER                      # cover radius RECONSTRUCTED; rim depth 1 F TEXT
V_air = math.pi * r_c ** 2 * t_rim + math.pi * r_c ** 2 * 0.01 / 2    # skirt volume + shallow dome (1 cm rise) RECONSTRUCTED
W_sub = (m_bowl * (1 - RHO / rho_brass) + m_ball * (1 - RHO / 8800) - m_cw) * G
P(f'cover radius {r_c*100:.1f} cm: trapped air {V_air*1e6:.0f} mL -> buoyancy {RHO*G*V_air:.2f} N; submerged weight of bowl+ball {W_sub:.2f} N')
P(f'air volume that would float the full bowl: {W_sub/(RHO*G)*1e6:.0f} mL -> bowl {"sinks at once" if RHO*G*V_air < W_sub else "hangs until the whistle bleeds the air"}')
s_stop = 0.04                                       # rim depth when hanging on hinge/chains RECONSTRUCTED (whistle ball must stay dry; pipe one finger long TEXT)
d_w = 3.0e-3; Cw = 0.7; A_w = area(d_w)
# water rises inside the skirt from depth s_stop to s_stop - t_rim; dp = rho g (depth of interface)
n = 2000; tt = 0.0; A_c = math.pi * r_c ** 2
ys = np.linspace(s_stop, s_stop - t_rim - 0.005, n)
for i in range(n - 1):
    dp = RHO * G * 0.5 * (ys[i] + ys[i + 1])
    qa = Cw * A_w * math.sqrt(2 * dp / RHO_AIR)
    tt += A_c * (ys[i] - ys[i + 1]) / qa
P(f'hanging with rim {s_stop*100:.0f} cm under: dp {RHO*G*s_stop:.0f} -> {RHO*G*(s_stop-t_rim-0.005):.0f} Pa, jet {math.sqrt(2*RHO*G*s_stop/RHO_AIR):.0f} -> {math.sqrt(2*RHO*G*(s_stop-t_rim-0.005)/RHO_AIR):.0f} m/s; whistle lasts {tt:.1f} s (windway {d_w*1e3:.0f} mm); with 2 mm: {tt*2.25:.1f} s; 4 mm: {tt*9/16:.1f} s')
