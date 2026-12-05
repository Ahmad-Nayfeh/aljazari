// The manuscript page behind every screen: paper, a ruled gold-and-vermilion frame, corner knots.
import { Container, Graphics, Sprite } from 'pixi.js';
import { arc, stroke, type Pt } from './ink.ts';
import { makePaperTexture } from './paper.ts';
import { C } from './palette.ts';

export class Page {
  readonly root = new Container();
  private paper = new Sprite(makePaperTexture());
  private frame = new Graphics();
  constructor() {
    this.root.addChild(this.paper, this.frame);
  }
  layout(w: number, h: number): void {
    this.paper.width = w;
    this.paper.height = h;
    const g = this.frame;
    g.clear();
    const m = Math.max(8, Math.min(w, h) * 0.022);
    const box = (i: number): Pt[] => [[m + i, m + i], [w - m - i, m + i], [w - m - i, h - m - i], [m + i, h - m - i]];
    stroke(g, box(0), 2.2, C.goldShade, 21, true, 0.9);
    stroke(g, box(4.5), 1.0, C.vermilion, 22, true, 0.85);
    stroke(g, box(8), 0.8, C.brown, 23, true, 0.6);
    // corner knots: a small gold rosette with a lapis heart
    for (const [cx, cy] of [[m + 4, m + 4], [w - m - 4, m + 4], [w - m - 4, h - m - 4], [m + 4, h - m - 4]] as Pt[]) {
      g.circle(cx, cy, 7.5).fill(C.gold);
      stroke(g, arc(cx, cy, 7.5, 7.5, 0, Math.PI * 2, 18), 1.1, C.brown, 31, true);
      g.circle(cx, cy, 3.2).fill(C.lapis);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        g.circle(cx + Math.cos(a) * 5.2, cy + Math.sin(a) * 5.2, 1.1).fill(C.vermilion);
      }
    }
  }
}
