import { useEffect, useRef } from "react";
import { atPhase, type Chamber, type HeartCycle } from "../simulation/heart";
import { radiusAt, passage, stroke, rooms, type Circulation, type View } from "./model";
import type { Clock } from "./Scene";

// A labelled diagram for browsers without WebGL. Shares the simulation clock,
// normalized chamber volumes and inverse-volume cell paths with the 3D view.
export function Diagram({
  clock,
  cycle,
  view,
  model,
  room,
}: {
  clock: Clock;
  cycle: HeartCycle;
  view: View;
  model: Circulation;
  room: Chamber;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const tube = passage(model.radius);
    let id = 0,
      last = -1;
    const line = (path: string, color: string, width: number) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke(new Path2D(path));
    };
    function draw() {
      id = requestAnimationFrame(draw);
      if (last === clock.phase) return;
      last = clock.phase;
      g.clearRect(0, 0, 1000, 900);
      g.save();
      g.translate(500, 450);
      if (view === "Artery") {
        g.rotate(0.23);
        g.fillStyle = "#542429";
        g.fillRect(-450, -135, 900, 270);
        g.fillStyle = "#dda463";
        g.fillRect(-450, -100, 900, 200);
        g.fillStyle = "#390f16";
        g.beginPath();
        g.moveTo(-450, -100);
        g.lineTo(450, -100);
        for (let x = 450; x >= -450; x -= 3) g.lineTo(x, 200 * radiusAt(x / 100 - 0.5, model.radius) - 100);
        g.closePath();
        g.fill();
        g.strokeStyle = "#ff9780";
        g.lineWidth = 6;
        g.stroke();
        for (let i = 0; i < 92; i++) {
          const x = tube.position((((i * 0.618 + clock.travel / tube.total) % 1) + 1) % 1);
          const y = (1 + 0.77 * Math.sin(i * 4.9)) * radiusAt(x, model.radius) - 1;
          g.beginPath();
          g.ellipse(x * 100 + 50, y * 100, 10, 6, i + 0.5 * clock.travel, 0, Math.PI * 2);
          g.fillStyle = "#ce463d";
          g.fill();
          g.strokeStyle = "#ff8165";
          g.lineWidth = 2;
          g.stroke();
        }
      } else {
        if (view === "Chest") {
          const f = 1 - 0.04 * Math.cos(clock.breath * Math.PI * 2);
          g.save();
          g.scale(f, f);
          for (const sign of [-1, 1]) {
            g.save();
            g.scale(sign, 1);
            const lung = new Path2D("M50 -170 Q190 -430 320 -190 Q435 35 378 260 Q150 170 60 250Z");
            g.fillStyle = "#3b6c8c55";
            g.fill(lung);
            g.strokeStyle = "#5b8da9";
            g.lineWidth = 3;
            g.stroke(lung);
            g.restore();
          }
          g.restore();
          g.scale(0.56, 0.56);
        }
        line("M-50 120V-215C-55 -400 225 -420 193 -208", "#c45043", 68);
        line("M-98 120Q-110 -300 212 -256", "#4a7eae", 56);
        const f = 0.86 + 0.14 * stroke(cycle, clock.phase);
        g.scale(f, f);
        const wall = new Path2D("M-220 -186C40 -314 297 -165 247 290Q221 412 -53 255Q-330 123 -220 -186Z");
        g.fillStyle = "#813536";
        g.fill(wall);
        g.strokeStyle = "#f48d72";
        g.lineWidth = 5;
        g.stroke(wall);
        if (view === "Chambers") {
          const ids = Object.keys(rooms) as Chamber[];
          ids.forEach((key, i) => {
            const r = Math.cbrt(atPhase(cycle.volume[key], clock.phase) / cycle.summary.endDiastolic[key]);
            const x = i % 2 === 0 ? -103 : 105,
              y = i < 2 ? -108 : i === 2 ? 62 : 117;
            g.fillStyle = i % 2 === 0 ? "#397cc0" : "#ed5a49";
            g.beginPath();
            g.ellipse(x, y, 90 * r, (i < 2 ? 72 : i === 2 ? 90 : 148) * r, 0, 0, Math.PI * 2);
            g.fill();
            if (key === room) {
              g.strokeStyle = "white";
              g.stroke();
            }
            g.fillStyle = "white";
            g.textAlign = "center";
            g.font = "bold 22px sans-serif";
            g.fillText(key.toUpperCase(), x, y + 6);
          });
        } else {
          const area = g.createRadialGradient(60, 158, 0, 60, 158, 169);
          area.addColorStop(0, "rgba(14,9,34," + Math.min(1, 2 * (1 - model.met)) + ")");
          area.addColorStop(1, "transparent");
          g.fillStyle = area;
          g.fill(wall);
          line(
            "M38 -196Q-23 -80 44 26T73 278 M19 -85Q128 -95 204 -10 M52 41Q-21 118 -167 60 M68 83L168 131",
            "#ffb07c",
            10,
          );
        }
      }
      g.restore();
    }
    draw();
    return () => cancelAnimationFrame(id);
  }, [clock, cycle, view, room, model]);
  return (
    <canvas
      ref={ref}
      width={1000}
      height={900}
      aria-label={view + " diagram"}
      style={{ objectFit: "contain", cursor: "default", touchAction: "auto" }}
    />
  );
}
