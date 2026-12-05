"""Round 3: does the Elephant Clock's ball-and-serpent reset close?  (energy and torque check)
Text values [P]: ball ~30 dirhams (90 g), counterweight 5 dirhams (15 g), pillars ~3 spans (0.75 m).
Everything else is RECONSTRUCTED and marked R.
Model: the sunk bowl is a hemispherical shell hinged at one rim point at the water surface; the serpent's
chain lifts the opposite rim point, rotating the bowl by phi about the hinge. Water left inside is the
spherical cap below the horizontal plane through the hinge, so it stays at or below the outside surface
and is weightless in water; only the metal (reduced by buoyancy while submerged) and the riding ball are lifted.
"""
import math
g=9.81; rho_w=1000.; rho_brass=8500.
def bowl_work(R, m_metal, m_ball=0.090, m_cw=0.015, phi=math.radians(90)):
    gp=g*(1-rho_w/rho_brass)                       # submerged weight per kg (upper bound: stays submerged)
    rise_com=R*math.sin(phi)+(R/2)*(math.cos(phi)-1)  # shell COM is R/2 below the rim-plane centre
    w_shell=m_metal*gp*rise_com
    w_ball=(m_ball*(1-rho_w/8800.)-m_cw)*g*R*math.sin(phi)*0.5   # ball rides near the centre, cw helps
    return w_shell,w_ball
def retained(R,phi):                               # water still in the bowl at tilt phi (m^3)
    h=R*(1-math.sin(phi)); return math.pi*h*h*(3*R-h)/3
print("ball energy available = m g drop")
for drop in (0.45,0.55,0.65):                      # R: head travel from falcon to vase
    print(f"  drop {drop:.2f} m -> {0.090*g*drop:.3f} J")
print("work to tilt the sunk bowl to 90 deg (shell, riding ball), J")
for R,m in ((0.08,0.355),(0.09,0.446),(0.10,0.546),(0.11,0.657),(0.11,0.400),(0.11,0.300)):
    ws,wb=bowl_work(R,m); print(f"  R={R*100:.0f} cm metal={m*1000:.0f} g: {ws:.3f} + {wb:.3f} = {ws+wb:.3f} J")
print("water retained vs tilt (R=10 cm), mL:",[round(retained(0.10,math.radians(a))*1e6) for a in (0,30,60,75,90)])
# torque check at the start of the lift (worst case for a near-balanced serpent)
Lh=0.30; rg=0.07                                   # R: ball arm, chain groove radius
for R,m in ((0.08,0.355),(0.10,0.546),(0.11,0.657)):
    F=(m*g*(1-rho_w/rho_brass)*R + (0.090*0.886-0.015)*g*R)/(2*R)   # force at far rim, hinge carries the rest
    print(f"  R={R*100:.0f} cm: far-rim force {F:.2f} N -> load torque {F*rg*1000:.0f} mN m vs ball torque {0.090*g*Lh*1000:.0f} mN m (arm {Lh} m, groove {rg} m)")
# swing time: serpent 1.2 kg, radius of gyration 0.22 m (R), mean net torque = half the surplus
I=1.2*0.22**2+0.090*Lh**2
for surplus in (0.05,0.10,0.15):
    a=surplus/I; t=math.sqrt(2*math.radians(110)/a)
    print(f"  mean net torque {surplus*1000:.0f} mN m -> 110 deg swing in {t:.1f} s (no water drag)")
