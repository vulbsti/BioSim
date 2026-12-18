import { display, type Frame } from "./model";

export function SodiumBalance({ f }: { f: Frame }) {
  const skin = f.sodiumLoss > 0 ? f.saltSweat / f.sodiumLoss : 0;
  return (
    <div className="sodiumScale" role="group" aria-label="Sodium lost since the start">
      <div>
        Sodium lost so far<b>{display(f, "sodiumLoss")} mg</b>
      </div>
      <div className="sodiumBar">
        <i style={{ width: 100 * skin + "%" }} />
        <i style={{ width: f.sodiumLoss > 0 ? 100 * (1 - skin) + "%" : "0%" }} />
      </div>
      <div>
        <span>Sweat {display(f, "saltSweat")}</span>
        <span>Urine {display(f, "saltUrine")}</span>
      </div>
    </div>
  );
}
