import { effectSteps, feedbackSteps as pairedReleaseSteps } from "./signalEffect";
import { exitMoments } from "./brushStudy";
import { powerSteps } from "./energy";
import { fibreSteps, mucinSteps } from "./colonStudy";
import { neckSteps } from "./gallbladderStudy";
import { bileSteps, inflowSteps } from "./lobuleStudy";
import { iliacSteps } from "./iliacStudy";
import { shiftSteps } from "./carbonCellStudy";
import { carbonSteps } from "./carbonStudy";
import { mealLungSteps } from "./mealLung";
import { course } from "./circuitStudy";
import { lipaseMoments } from "./lipids";
import { salivaSteps } from "./salivaStudy";
import { tearSteps } from "./tearStudy";
import { tasteRouteSteps } from "./tasteRouteStudy";
import { contactSteps } from "./smellContactStudy";
import { relaySteps } from "./olfactoryRelayStudy";
import { bulbSteps } from "./olfactoryBulbStudy";
import { smellSteps } from "./olfactionStudy";
import { tasteSteps } from "./tasteStudy";
import { flavorSteps } from "./flavorStudy";
import { passageSteps } from "./sinusoidCargo";
import { sinusoidSteps } from "./sinusoidStudy";
import { arrivalSteps } from "./insulinArrivalStudy";
import { pathMoments } from "./insulinReturnStudy";
import { depotMoments } from "./insulinDepotStudy";
import { captureMoments } from "./insulinCaptureStudy";
import { proximalStages } from "./proximalStudy";
import { filterSteps } from "./filterStudy";
import { brainSteps } from "./brainBarrierStudy";
import { gelSteps, sampleSteps, gastricMucinSteps } from "./juiceStudy";
import { crossingSteps } from "./absorptionStudy";
import { fingerSteps } from "./fingerStudy";
import { axonMoments } from "./axonSignal";
import { soleMoments } from "./plantarSignal";
import { touchSteps } from "./touchStudy";
import { drainageSteps } from "./renalDrain";
import { ureterSteps } from "./ureterStudy";
import { gravitySteps } from "./otolithStudy";
import { voidSteps } from "./voidingStudy";
import { ovarianSteps } from "./ovarianStudy";
import { sweatDuctSteps } from "./sweatDuctStudy";
import { coilSteps } from "./sweatCoilStudy";
import { exchangeSteps } from "./exchangeStudy";
import { ribosomeSteps } from "./ribosomeStudy";
import { exportSteps, pumpSteps } from "./grooveStudy";
import { foamSteps } from "./foamStudy";
import { liverStorageSteps, storageSteps } from "./storageStudy";
import { glycogenSteps } from "./glycogenStudy";
import { waterMoments } from "./water";
import { adhSteps } from "./adhGranule";
import { betaSteps } from "./betaReleaseStudy";
import { acinusSteps } from "./acinusStudy";
import { barrierSteps } from "./barrierStudy";
import { pepsinSteps } from "./pepsinStudy";
import { juicePathSteps, storedSteps } from "./pancreaticJourneyStudy";
import { activationSteps, heldSteps } from "./trypsinActivationStudy";
import { lipaseSteps } from "./lipaseStudy";
import { lymphPulse, clearLymph } from "./lymphValveStudy";
import { acidGateSteps } from "./gastricPumpStudy";
import { chiefSteps } from "./chiefStudy";
import { parietalSteps } from "./parietalStudy";
import { duplexSteps } from "./duplexStudy";
import { collectorSteps } from "./collectorStudy";
import { returnSteps } from "./returnStudy";
import { patrolSteps } from "./nodeStudy";
import { selectionSteps } from "./thymusStudy";
import { nightSteps } from "./eveningStudy";
import { boneSteps } from "./remodelStudy";
import { distalSteps } from "./distalStudy";
import { calciumSteps } from "./calciumStudy";
import { releaseSteps } from "./thyrocyteStudy";
import { feedbackSteps } from "./thyroidStudy";
import { sensorSteps } from "./vestibularStudy";
import { canalSteps } from "./canalStudy";
import { turnSteps } from "./balanceStudy";
import { impulseSteps } from "./chromaffinStudy";
import { principalSteps } from "./principalStudy";
import { peptideSteps } from "./pept1Study";
import { coneMoments } from "./coneSignalStudy";
import { refluxSteps } from "./refluxStudy";
import type { Study } from "./depth";

// Boundaries and useful still frames are fractions of an illustrated
// replay. The experiment clock and the scale of a particular clip differ.
export type Moment = { start: number; at: number; name: string; what: string };
import { portalSteps } from "./wallStudy";
export function stepsOf(d: Study): Moment[] {
  if (d.portalSignal) return portalSteps;
  if (d.cellFuel || d.musclePower !== undefined) return powerSteps(d);
  if (d.fuelStep) return fibreSteps;
  if (d.mucusStep) return mucinSteps;
  if (d.kind === "vessel-wall" && d.lumen)
    return [
      {
        start: 0,
        at: 0.09,
        name: "Inside the vessel",
        what:
          d.target === "traveller"
            ? "The cell enters this stretch of vessel. Look past its rim to see the wall around it."
            : "Watch the gold rim turn. The red cell has a thick edge and a dip on each face.",
      },
      {
        start: 0.33,
        at: 0.5,
        name: "Along the lining",
        what: d.target
          ? "The red cell is midway along this stretch. Watch the ridges of the lining slide past it."
          : "Drag to look sideways. Tap the lining to see the long, flat cells that touch the blood.",
      },
      {
        start: 0.67,
        at: 0.94,
        name: "Far end of the cut",
        what: "Return to the cut to find the same cell near the far end of this stretch.",
      },
    ];
  if (d.kind === "vessel-wall")
    return [
      {
        start: 0,
        at: 0.09,
        name: "Entering",
        what: "Find the red cell with the gold rim. It is enlarged to show its shape.",
      },
      {
        start: 0.33,
        at: 0.5,
        name: "Midway",
        what: "Open the wall and select the inner lining beside the cell. The red cell stays in the blood.",
      },
      {
        start: 0.67,
        at: 0.94,
        name: "Leaving",
        what: "The cell continues beyond the cut. The replay covers only this short length of vessel.",
      },
    ];
  if (d.iliac) return iliacSteps(d.iliac);
  if (d.kind === "gas-cell") return shiftSteps(d.gasToAir);
  if (d.kind === "meal-lung") return mealLungSteps;
  if (d.kind === "blood-ride" || d.kind === "oxygen-loop") return d.carbonLoop ? carbonSteps : course;
  if (d.kind === "cone-signal") return coneMoments(d);
  if (d.lipaseSite) return lipaseMoments;
  if (d.kind === "bsep") return pumpSteps(d.blocked);
  if (d.kind === "bile-pouch" && d.lumen) return neckSteps;
  if (d.kind === "canaliculus") return exportSteps(d.blocked);
  if (d.canal !== undefined) return bileSteps;
  if (d.insulinInflow) return inflowSteps;
  if (d.lobularCell) return d.lobularCell.steps;
  if (d.kind === "sinusoid-wall") return d.liverPass ? passageSteps(d.liverPass) : sinusoidSteps;
  if (d.kind === "insulin-arrival") return arrivalSteps;
  if (d.kind === "insulin-feedback") return pairedReleaseSteps;
  if (d.kind === "insulin-effect") return effectSteps;
  if (d.kind === "insulin-return") return pathMoments;
  if (d.kind === "insulin-depot") return depotMoments;
  if (d.kind === "insulin-capture") return captureMoments;
  if (d.kind === "proximal") return proximalStages;
  if (d.kind === "filter-wall") return filterSteps(d.filterTrack ?? d.target);
  if (d.kind === "brain-barrier")
    return d.sites.some((s) => s.id === "glucose")
      ? brainSteps
      : [
          {
            start: 0,
            at: 0.12,
            name: "In the vessel",
            what: "No glucose transfer interval has elapsed. Red cells carry oxygen in blood.",
          },
          {
            start: 0.38,
            at: 0.53,
            name: "Across the wall",
            what: "Oxygen can diffuse out of the capillary. Red cells stay inside.",
          },
          {
            start: 0.74,
            at: 0.88,
            name: "Into tissue",
            what: "Move the experiment forward to follow a glucose molecule too.",
          },
        ];
  if (d.kind === "gastric-fluid")
    return d.mucin ? gastricMucinSteps : d.byGel ? gelSteps(!!d.blocked) : sampleSteps(d.target);
  if (d.transfer) return crossingSteps(d.transfer, d.kind === "tunnel" || d.kind === "bend", d.crossingPart);
  if (d.kind === "fingertip") return fingerSteps;
  if (d.kind === "axon") return axonMoments(!!d.blocked);
  if (d.foot) return soleMoments(d.foot, !!d.blocked);
  if (d.hand) return touchSteps(d.hand, !!d.blocked);
  if (d.renalTrip) return drainageSteps;
  if (d.kind === "ureter") return ureterSteps(!!d.blocked);
  if (d.kind === "thyrocyte") return releaseSteps(!!d.blocked);
  if (d.motion) return gravitySteps(d.motion);
  if (d.outflow) return voidSteps(d.outflow.mode);
  if (d.kind === "ovarian") return ovarianSteps(!!d.blocked);
  if (d.refill) return boneSteps(d.refill);
  if (d.kind === "distal") return distalSteps(d.calcium!);
  if (d.kind === "pepsin") return pepsinSteps;
  if (d.kind === "bile-route") return storedSteps(d.bileQuiet);
  if (d.kind === "juice-path") return juicePathSteps;
  if (d.kind === "trypsin-start") return d.blocked ? heldSteps : activationSteps;
  if (d.kind === "lipase-cut") return lipaseSteps;
  if (d.kind === "lymph-valve") return d.sites.some((s) => s.id === "fat") ? lymphPulse : clearLymph;
  if (d.kind === "acid-gate") return acidGateSteps(!!d.blocked);
  if (d.patch) return sweatDuctSteps(d.patch);
  if (d.kind === "sweat-coil") return coilSteps(!!d.blocked);
  if (d.kind === "amino-exchange") return exchangeSteps;
  if (d.kind === "ribosome") return ribosomeSteps;
  if (d.kind === "foam-cell") return foamSteps;
  if (d.liverSugar) return liverStorageSteps;
  if (d.storeRing) return storageSteps;
  if (d.glycogen) return glycogenSteps(d.glycogen.split);
  if (d.kind === "water-crossing") return waterMoments(!!d.blocked);
  if (d.kind === "adh-release") return adhSteps(!!d.blocked);
  if (d.kind === "beta-release") return betaSteps(!!d.blocked);
  if (d.kind === "acinus") return acinusSteps(!!d.blocked);
  if (d.kind === "barrier") return barrierSteps(!!d.blocked);
  if (d.kind === "chief-cell") return chiefSteps(!!d.blocked);
  if (d.kind === "parietal") return parietalSteps(!!d.blocked);
  if (d.duplex) return duplexSteps(d.duplex);
  if (d.kind === "collector") return collectorSteps(!!d.leak);
  if (d.kind === "drainage") return returnSteps(d.patrol!);
  if (d.patrol) return patrolSteps(d.patrol);
  if (d.selection) return selectionSteps(d.selection);
  if (d.evening) return nightSteps(d.evening);
  if (d.calcium) return calciumSteps(d.calcium);
  if (d.thyroid) return feedbackSteps(d.thyroid);
  if (d.kind === "ampulla") return sensorSteps(d.turn!, d.earLeft!);
  if (d.turn && d.earLeft !== undefined) return canalSteps(d.turn, d.earLeft);
  if (d.turn) return turnSteps(d.turn);
  if (d.kind === "chromaffin") return impulseSteps(!!d.blocked);
  if (d.kind === "principal") return principalSteps(!!d.blocked);
  if (d.kind === "pept1") return peptideSteps(!!d.blocked);
  if (d.kind === "reflux") return refluxSteps(d);
  if (d.kind === "v2")
    return d.blocked
      ? [
          {
            start: 0,
            at: 0.14,
            name: "Pass the receptor",
            what: "The gold peptide misses the green pocket.",
          },
          {
            start: 0.21,
            at: 0.33,
            name: "No signal",
            what: "The G protein stays quiet in this local example.",
          },
          {
            start: 0.45,
            at: 0.65,
            name: "Hold the sac",
            what: "Restore binding here to compare the two membranes.",
          },
          {
            start: 0.81,
            at: 0.932,
            name: "No added channels",
            what: "This delivery never happens. Existing channels elsewhere can still work.",
          },
        ]
      : [
          {
            start: 0,
            at: 0.19,
            name: "Bind below",
            what: d.parent.startsWith("adh-release~")
              ? "After circulation, gold ADH binds on the blood side of a kidney cell."
              : "ADH sits in the green receptor. Choose V2 binding to see the pocket.",
          },
          {
            start: 0.2,
            at: 0.3,
            name: "Relay inside",
            what: "ADH stays at the receptor. A signal reaches the sac of blue water channels.",
          },
          {
            start: 0.32,
            at: 0.5,
            name: "Dock the sac",
            what: "Its curved membrane touches the surface facing the duct.",
          },
          {
            start: 0.52,
            at: 0.65,
            name: "Join the membranes",
            what: "The opening widens. AQP2 moves with the membrane.",
          },
          {
            start: 0.81,
            at: 0.932,
            name: "Admit water",
            what: "Water enters from the duct through the new blue channels.",
          },
        ];
  if (d.kind === "pore")
    return d.noGradient
      ? [
          {
            start: 0,
            at: 0,
            name: "Start in the middle",
            what: "Follow the gold molecule in one file of water.",
          },
          {
            start: 0.12,
            at: 0.125,
            name: "One direction",
            what: "This file moves toward the cell. A neighboring file can go the other way.",
          },
          { start: 0.27, at: 0.375, name: "Back again", what: "Motion reverses. The passage remains open." },
          {
            start: 0.5,
            at: 1,
            name: "Balanced movement",
            what: "There is no net transfer in this example. Restore the gradient to see a crossing.",
          },
        ]
      : [
          {
            start: 0,
            at: 0.086,
            name: "From the duct",
            what: "Follow the gold molecule. Blue water already occupies the pore.",
          },
          {
            start: 0.28,
            at: 0.348,
            name: "Pass the filter",
            what: "Four groups restrict the width and chemistry of this narrow region.",
          },
          {
            start: 0.44,
            at: 0.489,
            name: "Move in single file",
            what: "The molecule turns near the two purple asparagine groups. Water molecules cannot pass each other here.",
          },
          {
            start: 0.65,
            at: 0.96,
            name: "Reach the cell",
            what: "Water has entered the cell. Other channels on the far side allow it to leave toward blood.",
          },
        ];
  if (d.kind === "glut2") return exitMoments(d.richerSide === "fluid");
  if (d.kind === "brush")
    return [
      {
        start: 0,
        at: 0.135,
        name: "Land on the lining",
        what: "A pair of glucose rings called maltose reaches a digestive enzyme at the cell surface.",
      },
      {
        start: 0.173,
        at: 0.27,
        name: "Cut the last link",
        what: "Maltase uses water to release two glucose molecules. Both are still outside the cell.",
      },
      {
        start: 0.32,
        at: 0.441,
        name: d.blocked ? "No sodium available" : "Meet two sodium ions",
        what: d.blocked
          ? "No sodium is available to this carrier. The gold glucose ring remains above the membrane."
          : "Two blue sodium ions help the green carrier take in the gold glucose ring. Look for its pocket.",
      },
      {
        start: 0.492,
        at: 0.647,
        name: d.blocked ? "An empty pocket" : "Close the outer gate",
        what: d.blocked
          ? "The transporter stays open toward the intestine. It cannot run this cycle."
          : "Both sides close around the cargo. Slide the cut to see the pocket inside SGLT1.",
      },
      {
        start: 0.7,
        at: 0.824,
        name: d.blocked ? "Check the other side" : "Open toward the cell",
        what: d.blocked
          ? "The gold ring stays above the carrier. Add sodium and look at the cell side below."
          : "The carrier changes shape. Its lower side opens and releases sodium and glucose into the cell.",
      },
      {
        start: 0.9,
        at: 0.97,
        name: d.blocked ? "Two sugars outside" : "One glucose inside",
        what: d.blocked
          ? "The gold ring stays above. Add sodium to compare one transport cycle. The meal rate stays fixed."
          : "The gold ring is below the carrier, inside the cell. Try No sodium. The meal rate stays fixed.",
      },
    ];
  if (d.kind === "amylase" || d.kind === "pan-amylase")
    return [
      {
        start: 0,
        at: 0.055,
        name: "Find five glucose rings",
        what: "Starch contains chains of glucose. This short fragment has five rings joined by four links.",
      },
      {
        start: 0.23,
        at: 0.353,
        name: "Fit into the groove",
        what: "The blue protein holds the chain near its active site. The bright red link sits between the third and fourth rings.",
      },
      {
        start: 0.4,
        at: 0.48,
        name: d.blocked ? "Leave the link intact" : "Use one water molecule",
        what: d.blocked
          ? "The inactive example keeps the same fit. Water is nearby, but the link stays intact."
          : "Breaking a link with water is called hydrolysis. Its parts finish the two new ends.",
      },
      {
        start: 0.56,
        at: 0.71,
        name: d.blocked ? "Release a single chain" : "Separate the fragments",
        what: d.blocked
          ? "Count all five rings along the same chain as it moves out of the groove."
          : "Three rings leave together as maltotriose. The other two form maltose.",
      },
      {
        start: 0.82,
        at: 0.98,
        name: "Count free glucose",
        what: d.blocked
          ? "Still zero. Turn cutting on to compare the same moment."
          : "Still zero. Enzymes on the lining of the small intestine can release glucose from these shorter chains.",
      },
    ];
  if (d.kind === "taste-path") return tasteRouteSteps(!!d.blocked);
  if (d.kind === "smell-contact") return contactSteps(!!d.blocked, !!d.held);
  if (d.kind === "smell-relay") return relaySteps(!!d.blocked);
  if (d.kind === "smell-bulb") return bulbSteps(!!d.blocked);
  if (d.kind === "smell-cells") return smellSteps(!!d.blocked);
  if (d.kind === "taste-bud") return tasteSteps(!!d.blocked);
  if (d.kind === "tears") return tearSteps(!!d.blocked);
  if (d.kind === "flavor") return flavorSteps(!!d.blocked);
  if (d.kind === "salivary") return salivaSteps;
  if (d.kind === "chew")
    return [
      {
        start: 0,
        at: 0.066,
        name: "Set the bite in place",
        what: "A piece of food rests between the back teeth. The tongue and cheek help keep it on the chewing surfaces.",
      },
      {
        start: 0.14,
        at: 0.205,
        name: "Press between the molars",
        what: "The lower jaw rises. The uneven surfaces press into the bite from both sides.",
      },
      {
        start: 0.3,
        at: 0.423,
        name: "Break into pieces",
        what: "As the jaw opens and slides, smaller fragments spread over the lower molars.",
      },
      {
        start: 0.5,
        at: 0.59,
        name: "Mix in saliva",
        what: "Saliva spreads over the pieces as the teeth continue to grind. A wet surface makes the food easier to move.",
      },
      {
        start: 0.76,
        at: 0.858,
        name: "Collect with the tongue",
        what: "The tongue folds toward the chewing side and brings the pieces toward the middle. The upper teeth fade so you can see the transfer.",
      },
      {
        start: 0.93,
        at: 1,
        name: "Prepare to swallow",
        what: "The moistened pieces hold together in a soft bite called a bolus. Follow it into the throat.",
      },
    ];
  if (d.kind === "heme")
    return [
      {
        start: 0,
        at: 0.145,
        name: "Catch the carriers",
        what: "The blue proteins hold iron. Two arms of a green receptor bind them on the outer surface of a developing red cell.",
      },
      {
        start: 0.18,
        at: 0.274,
        name: "Fold inward",
        what: "The membrane sinks beneath the receptor and closes over the cargo. Watch which side of the membrane faces the iron.",
      },
      {
        start: 0.37,
        at: 0.48,
        name: "Free the iron",
        what: "Amber marks an acidic compartment. Iron comes off the carriers. An enzyme changes the iron to a form that can leave.",
      },
      {
        start: 0.49,
        at: 0.61,
        name: "Reach a mitochondrion",
        what: "The brighter ion crosses out of the pocket on the left and heads for the folded membrane on the right. Several transport steps are combined.",
      },
      {
        start: 0.67,
        at: 0.791,
        name: "Fit iron into the ring",
        what: "On the inner membrane, ferrochelatase seats iron in the center of the ring. This makes heme. The empty carriers start their return.",
      },
      {
        start: 0.84,
        at: 1,
        name: "Join a globin chain",
        what: "Heme fits into a pocket in the coral ribbon above. Four chains like this one, each with heme, make a hemoglobin molecule.",
      },
    ];
  if (d.kind === "island")
    return [
      {
        start: 0,
        at: 0.06,
        name: "Start beside a helper",
        what: "Find the large purple nucleus in the bright cell just right of the green macrophage. The front is cut away.",
      },
      {
        start: 0.14,
        at: 0.28,
        name: "Build hemoglobin",
        what: "The cell fills with oxygen-carrying protein. The nucleus shrinks and moves toward the helper.",
      },
      {
        start: 0.34,
        at: 0.46,
        name: "Pinch off the nucleus",
        what: "A narrow neck forms. Membrane wraps the nucleus on the left as it separates from the red cell.",
      },
      {
        start: 0.52,
        at: 0.6,
        name: "Collect the nucleus",
        what: "The macrophage takes in the discarded package. The young red cell without a nucleus is called a reticulocyte.",
      },
      {
        start: 0.68,
        at: 0.77,
        name: "Enter the blood",
        what: "The reticulocyte bends through the thin wall of a marrow blood channel called a sinus.",
      },
      {
        start: 0.87,
        at: 1,
        name: "Mature in circulation",
        what: "Later, the young cell sheds its last organelles and takes on the dimpled shape of a mature red cell.",
      },
    ];
  if (d.kind === "slit") {
    return [
      {
        start: 0,
        at: 0.065,
        name: "Approach",
        what: "A dimpled disc moves through the loose fibres on the left. The open channel lies on the right.",
      },
      {
        start: 0.2,
        at: 0.28,
        name: "Enter the slit",
        what: "The leading edge presses into a gap only 1.2 µm high. The disc spans almost 8 µm.",
      },
      d.held
        ? {
            start: 0.335,
            at: 0.5,
            name: "Meet resistance",
            what: "The stiffer cell can push a short way in. Very little of its membrane fits through the gap.",
          }
        : {
            start: 0.335,
            at: 0.5,
            name: "Squeeze through",
            what: "Both bulges belong to one red cell. As the right side fills, the left side shrinks.",
          },
      d.held
        ? {
            start: 0.67,
            at: 0.97,
            name: "Stay in the cord",
            what: "The red cell stays on the left in this example. That delay alone does not tell us its fate.",
          }
        : {
            start: 0.67,
            at: 0.98,
            name: "Rejoin the blood",
            what: "The last part clears the wall. The disc recovers its shape inside the collecting channel.",
          },
    ];
  }
  if (d.kind === "clearance")
    return [
      {
        start: 0,
        at: 0.09,
        name: "Recognize a cell",
        what: "This macrophage has recognized a worn red cell for removal. Its own nucleus is the dark purple fold on the left.",
      },
      {
        start: 0.1,
        at: 0.26,
        name: "Wrap around it",
        what: "The membrane reaches around the disc. The near half is cut away so you can see the pocket form.",
      },
      {
        start: 0.33,
        at: 0.43,
        name: "Seal the pocket",
        what: "The rims meet, enclosing the red cell. The pocket moves deeper into the macrophage.",
      },
      {
        start: 0.5,
        at: 0.62,
        name: "Digest the cell",
        what: "The golden sacs merge with the pocket. Their enzymes break down the cell and the protein around each heme.",
      },
      {
        start: 0.66,
        at: 0.78,
        name: "Recover heme",
        what: "One heme is magnified. It moves from the pocket to the surrounding cytoplasm with the iron at its center.",
      },
      {
        start: 0.813,
        at: 1,
        name: "Release the iron",
        what: "An enzyme opens the ring. The green pigment and the gold iron separate. The iron can now be stored or exported.",
      },
    ];
  if (d.kind === "iron-export")
    return [
      {
        start: 0,
        at: 0.04,
        name: "Start in the cell",
        what: "The outlined gold ion begins below the membrane. The carrier above already holds one iron ion.",
      },
      d.blocked
        ? {
            start: 0.18,
            at: 0.31,
            name: "Bind hepcidin",
            what: "The pink hormone fits into the green exporter from outside. It occupies the opening the iron needs.",
          }
        : {
            start: 0.18,
            at: 0.33,
            name: "Cross the membrane",
            what: "The exporter binds the ion and exposes it to the outside. You’re seeing the outward-facing shape.",
          },
      d.blocked
        ? {
            start: 0.42,
            at: 0.58,
            name: "Block the opening",
            what: "The ion stays at the exporter. It never reaches the enzymes outside that would prepare it for the carrier.",
          }
        : {
            start: 0.42,
            at: 0.6,
            name: "Change its charge",
            what: "An enzyme outside helps remove an electron. The iron changes from Fe²⁺ to Fe³⁺, the form that fits the carrier.",
          },
      d.blocked
        ? {
            start: 0.64,
            at: 0.78,
            name: "Miss the transfer",
            what: "The carrier still has an empty site. The iron at the membrane cannot reach it.",
          }
        : {
            start: 0.64,
            at: 0.77,
            name: "Load the carrier",
            what: "The new ion enters the unoccupied binding site. One transferrin protein can carry two iron ions.",
          },
      d.blocked
        ? {
            start: 0.84,
            at: 1,
            name: "One occupied site",
            what: "The same carrier moves on with one ion. Compare Free gate to see the missing iron travel with it.",
          }
        : {
            start: 0.84,
            at: 1,
            name: "Two occupied sites",
            what: "The gold ion moves with the blue carrier. This iron can now travel in blood to cells that need it.",
          },
    ];
  return [];
}
export function stepAt(steps: Moment[], t: number) {
  let n = 0;
  while (n < steps.length - 1 && steps[n + 1].start <= t) n++;
  return n;
}
