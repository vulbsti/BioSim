// A plain-language example of the work done by each nerve, rather
// than a complete territory or a test for neurological disease.
const examples: Record<string, string> = {
  "cauda-equina":
    "Below the end of the cord, roots fan down through the spinal canal to serve the lower limbs and pelvis.",
  "anterior-root-of-spinal-nerve":
    "Motor fibres leave the spinal cord through the front root. They meet sensory fibres outside the cord.",
  "posterior-root-of-spinal-nerve":
    "Messages about touch and position enter the spinal cord through this back root.",
  "sympathetic-trunk":
    "This chain of relay stations beside the spine helps distribute signals that change sweating and blood vessel tone.",
  "sympathetic-nerves": "These fibres help adjust automatic functions such as the width of blood vessels.",
  "intercostal-nerves":
    "These run between the ribs. They carry signals to breathing muscles and bring sensation back from the body wall.",
  "vagus-nerve-x":
    "This nerve runs from the brainstem into the chest and abdomen. It senses internal conditions and can slow the heart.",
  "trigeminal-nerve-v":
    "Its branches bring much of the face’s sensation to the brainstem. One division also drives chewing muscles.",
  "olfactory-nerve-i": "Fibres from smell receptors at the roof of the nose enter the olfactory bulb.",
  "optic-nerve-ii": "Cells in the retina send visual signals toward the brain along this nerve.",
  "oculomotor-nerve-iii":
    "This nerve moves the eye in several directions, lifts the lid and carries signals for pupil narrowing.",
  "trochlear-nerve-iv":
    "This runs to the superior oblique muscle, which helps the eye look down when turned inward.",
  "abducens-nerve-vi": "This nerve drives the muscle that turns the eye outward, away from the nose.",
  "facial-nerve-vii":
    "A smile and a blink both use this nerve. Some of its branches also carry taste or control glands.",
  "glossopharyngeal-nerve-ix":
    "This carries taste from the back third of the tongue and helps coordinate swallowing.",
  "accessory-nerve-xi": "Use this nerve to turn your head or shrug your shoulder.",
  "hypoglossal-nerve-xii": "This controls most tongue muscles when shaping a word or moving a bite of food.",
  "chorda-tympani":
    "Taste from the front of the tongue returns through this facial nerve branch. It also carries signals to salivary glands.",
  "lingual-nerve":
    "It carries touch from the front of the tongue. Taste fibres travel alongside for part of the way.",
  "buccal-nerve":
    "This sensory branch carries signals from the cheek, including the lining inside the mouth.",
  "ophthalmic-nerve":
    "The upper division of the trigeminal nerve senses the cornea, upper eyelid and forehead.",
  "maxillary-nerve":
    "This division of the trigeminal nerve brings sensation from the midface, upper teeth and palate.",
  "meningeal-branch-of-maxillary-nerve":
    "This small sensory branch serves the tough lining inside part of the skull.",
  "inferior-alveolar-nerve": "This sensory route travels through the lower jaw to the lower teeth.",
  "mental-nerve": "This branch emerges through the lower jaw to sense the chin and lower lip.",
  "nerve-to-mylohyoid-muscle": "This helps raise the floor of the mouth when swallowing.",
  "anterior-division-of-mandibular-nerve":
    "Many fibres here control the muscles that close the jaw. A sensory branch serves the cheek.",
  "posterior-division-of-mandibular-nerve":
    "Its branches carry sensation from the lower teeth, tongue and parts of the side of the head.",
  "median-nerve":
    "This nerve crosses the wrist through the carpal tunnel. It carries touch from the index fingertip and helps oppose the thumb.",
  "radial-nerve":
    "Signals along this nerve straighten the elbow, wrist and fingers. Other fibres carry sensation from the back of the limb.",
  "ulnar-nerve":
    "This passes behind the inner elbow. Its branches sense the little finger and drive many of the small muscles in the hand.",
  "axillary-nerve":
    "This winds around the upper arm bone. It helps the deltoid lift the arm and senses a patch of skin over the shoulder.",
  "musculocutaneous-nerve":
    "This drives elbow flexors including the biceps and continues as a sensory branch to the outer forearm.",
  "anterior-interosseous-nerve-of-forearm":
    "This deep branch helps bend the tips of the thumb and index finger to make a pinch.",
  "posterior-interosseous-nerve-of-forearm":
    "This continuation of the deep radial branch drives muscles that straighten the fingers and thumb.",
  "deep-branch-of-radial-nerve":
    "This turns through the supinator muscle toward muscles that straighten the fingers.",
  "superficial-branch-of-radial-nerve":
    "This follows the thumb side of the forearm and carries sensation from the back of the hand.",
  "dorsal-branch-of-ulnar-nerve":
    "This winds toward the back of the hand and carries sensation from the little finger side.",
  "deep-branch-of-ulnar-nerve":
    "This drives small hand muscles, including those that spread the fingers apart.",
  "superficial-branch-of-ulnar-nerve":
    "Most fibres here carry touch from the little finger and the adjacent half of the ring finger.",
  "communicating-branch-of-median-nerve-with-ulnar-nerve":
    "Here fibres pass between two nerve bundles. The areas each nerve serves can vary between people.",
  "dorsal-scapular-nerve": "This drives the rhomboids, which draw the shoulder blade toward the spine.",
  "long-thoracic-nerve":
    "This runs down the chest to the serratus anterior, which holds the shoulder blade against the ribs as you reach forward.",
  "thoracodorsal-nerve": "This reaches the latissimus dorsi, which pulls the arm down and back.",
  "suprascapular-nerve": "This supplies two rotator cuff muscles that help lift and rotate the arm.",
  "subclavian-nerve": "This supplies the small muscle beneath the collarbone that helps steady it.",
  "sciatic-nerve":
    "Two major bundles share a sheath through much of the back of the thigh. The touch from the sole follows the tibial bundle toward the pelvis.",
  "tibial-nerve":
    "This runs behind the knee and down the calf. It carries touch from the sole and motor signals that help you stand on tiptoe.",
  "medial-plantar-nerve":
    "This nerve runs along the inner sole. Sensory fibres from the big toe pass behind the inner ankle into the tibial nerve.",
  "lateral-plantar-nerve":
    "This crosses the sole to the little toe side and controls many small muscles in the foot.",
  "common-fibular-nerve":
    "This part of the sciatic nerve winds around the outer knee. Its branches help lift and turn the foot.",
  "deep-fibular-nerve":
    "This helps lift the foot and toes. A sensory branch reaches the gap between the first two toes.",
  "superficial-fibular-nerve":
    "This helps turn the sole outward and carries sensation from much of the top of the foot.",
  "femoral-nerve":
    "Fibres in this nerve let the quadriceps straighten the knee. Sensory branches serve the front of the thigh and inner lower leg.",
  "obturator-nerve": "This supplies many of the muscles that draw the thigh inward toward the other leg.",
  "saphenous-nerve":
    "This long sensory branch of the femoral nerve carries signals from the inner leg and foot.",
  "infrapatellar-branch-of-saphenous-nerve":
    "This sensory branch passes across the inner knee to skin below the kneecap.",
  "sural-nerve":
    "This runs down the back of the lower leg and carries touch from the outer edge of the foot.",
  "sural-communicating-branch-of-common-fibular-nerve":
    "This branch can join a branch of the tibial nerve to form the sural nerve.",
  "medial-sural-cutaneous-nerve":
    "This sensory branch runs down the back of the calf and often helps form the sural nerve.",
  "superior-gluteal-nerve": "This runs to muscles that keep the pelvis level when you stand on one leg.",
  "nerve-to-piriformis-muscle":
    "This supplies a deep hip muscle that helps turn the thigh outward when the hip is straight.",
  "nerve-to-quadratus-femoris-muscle": "This supplies deep muscles that rotate and steady the hip.",
  "pudendal-nerve":
    "This carries sensation from the perineum and helps control the external sphincters for urine and stool.",
  "ilio-inguinal-nerve":
    "This nerve reaches the groin and carries sensation from a small patch on the upper inner thigh.",
  "iliohypogastric-nerve":
    "This supplies part of the abdominal wall and carries sensation from skin over the lower abdomen and side of the hip.",
  "genitofemoral-nerve": "This divides into branches serving the groin and the top of the thigh.",
  "genital-branch-of-genitofemoral-nerve":
    "This travels through the inguinal canal and supplies part of the genital region.",
  "femoral-branch-of-genitofemoral-nerve":
    "This carries sensation from skin at the very top of the front of the thigh.",
};
export function exampleFor(key: string) {
  const k = key.replace(/^(left|right)-/, "");
  if (examples[k]) return examples[k];
  if (k.endsWith("of-brachial-plexus"))
    return k.startsWith("posterior")
      ? "Fibres from several spinal levels regroup here on their way to the back of the arm and forearm."
      : "Here fibres from the neck regroup into bundles for the shoulder, arm and hand. Sensory fibres travel back through this network.";
  if (k.includes("plantar-digital"))
    return k.startsWith("proper")
      ? "Fine branches run along the toes. Pressing a toe pad excites sensory endings whose fibres travel back along one of these branches."
      : "In the forefoot, sensory fibres from adjacent toe branches share a common bundle heading back across the sole.";
  if (k.includes("palmar-digital"))
    return "These branches carry signals from the palm side of the fingers, including the pads that sense fine textures.";
  if (k.includes("dorsal-digital"))
    return k.includes("fibular")
      ? "These small sensory branches run along the upper side of the toes."
      : "These branches carry touch from the backs of the fingers.";
  if (k.includes("dorsal-cutaneous-nerve-of-foot"))
    return "This sensory branch reaches skin across part of the top of the foot.";
  if (k.includes("pectoral-nerve"))
    return "This supplies chest muscle used to draw the upper arm toward the body.";
  if (k.includes("subscapular-nerve"))
    return "This supplies the subscapularis, which turns the upper arm inward and holds it in its socket.";
  if (k.includes("of-obturator")) return examples["obturator-nerve"];
  if (k.includes("palmar-branch")) return "This sensory branch supplies skin in the palm near the wrist.";
  if (k.includes("muscular-branches"))
    return "Here motor fibres leave the parent bundle and enter muscle. " + examples[k.split("of-")[1]];
  if (k.includes("cutaneous"))
    return (
      "This brings sensations including touch and temperature from the skin of the " +
      (k.includes("femoral")
        ? "thigh"
        : k.includes("antebrachial")
          ? "forearm"
          : k.includes("crural")
            ? "lower leg"
            : "upper arm") +
      "."
    );
  return "";
}
