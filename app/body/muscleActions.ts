// A short guide to what a muscle can do. These cues are independent
// of exercise timing, activation data and any model of strength.
// The atlas includes both named parts and muscle groups. Match the
// action to the label. Left and right IDs are not always paired.
export const muscleActions: [RegExp, string][] = [
  [
    /rectus femoris/i,
    "This front thigh muscle crosses the hip and knee. It lifts your thigh and straightens your knee, as when you kick.",
  ],
  [
    /sartorius/i,
    "This long strap crosses the thigh diagonally. It helps bend the hip and knee and turn the thigh outward.",
  ],
  [
    /vastus/i,
    "Part of the quadriceps. It pulls on the kneecap to straighten your knee as you rise from a chair.",
  ],
  [
    /biceps femoris|semitendinosus|semimembranosus/i,
    "Part of the hamstrings on the back of the thigh. It helps bend the knee.",
  ],
  [
    /gluteus maximus/i,
    "This large buttock muscle drives the thigh backward at the hip. It helps you rise and climb stairs.",
  ],
  [
    /gluteus (medius|minimus)/i,
    "This muscle moves the thigh sideways and helps keep your pelvis level when you stand on one leg.",
  ],
  [
    /adductor (magnus|longus|brevis|minimus)|gracilis/i,
    "This inner thigh muscle pulls the leg toward the other leg.",
  ],
  [
    /soleus|gastrocnemius/i,
    "This calf muscle pulls on the heel through the Achilles tendon to push you off the ground.",
  ],
  [
    /tibialis anterior/i,
    "At the front of your shin, this muscle lifts your foot so your toes can clear the ground.",
  ],
  [
    /tibialis posterior/i,
    "This deep calf muscle turns the sole inward and supports the arch on the inner side of your foot.",
  ],
  [
    /fibularis (longus|brevis)/i,
    "On the outer side of the lower leg, this muscle helps turn the sole outward and point the foot down.",
  ],
  [/fibularis tertius/i, "This muscle lifts the foot and helps turn the sole outward."],
  [
    /tensor fasciae latae/i,
    "At the outer hip, this muscle helps move the thigh sideways and steadies the pelvis through the iliotibial band.",
  ],
  [
    /subscapularis/i,
    "This rotator cuff muscle lies between the shoulder blade and the ribs. It turns your upper arm inward and steadies the shoulder joint.",
  ],
  [
    /levator scapulae/i,
    "This muscle links the neck and the upper corner of the shoulder blade. It helps lift the shoulder blade.",
  ],
  [/psoas major|iliacus/i, "This deep hip muscle helps lift the thigh toward the trunk."],
  [
    /pectoralis major/i,
    "This broad chest muscle brings the upper arm across the body and helps turn it inward.",
  ],
  [
    /pectoralis minor/i,
    "This deep chest muscle draws the shoulder blade forward and down against the chest.",
  ],
  [
    /deltoid/i,
    "This muscle wraps over the shoulder. Its different parts lift the arm forward, out to the side or backward.",
  ],
  [/biceps brachii/i, "At the front of the upper arm, the biceps bends the elbow and turns the palm upward."],
  [
    /triceps brachii|anconeus/i,
    "At the back of the arm, this muscle helps straighten the elbow when you push.",
  ],
  [
    /\bbrachialis\b|brachioradialis/i,
    "This muscle brings your forearm toward your upper arm by bending the elbow.",
  ],
  [/latissimus dorsi/i, "This broad back muscle draws the upper arm down and back, as in a pull-up."],
  [
    /trapezius/i,
    "Across the neck and upper back, this muscle steadies and turns the shoulder blade when you reach.",
  ],
  [
    /infraspinatus|teres minor/i,
    "This rotator cuff muscle helps hold the upper arm in the shoulder socket and turn it outward.",
  ],
  [
    /serratus anterior/i,
    "This muscle runs from the ribs to the shoulder blade, holding it against the chest as you reach.",
  ],
  [
    /rectus abdominis/i,
    "This muscle along the front of your abdomen helps bend your spine forward and brace your trunk.",
  ],
  [
    /intercostal/i,
    "Between neighboring ribs, this muscle helps control the movement of the chest wall during breathing.",
  ],
  // Forearm, hand and shoulder. Distinguish digits of the hands and feet,
  // as well as muscles that cross the elbow from those that stop above it.
  [
    /coracobrachialis/i,
    "It runs from the shoulder blade to the upper arm. Its pull brings the arm forward and toward the chest.",
  ],
  [
    /pronator quadratus/i,
    "This short sheet near the wrist draws the radius across the ulna. With the elbow bent, that turns your palm down.",
  ],
  [
    /pronator teres/i,
    "This diagonal pull near your elbow turns your forearm palm down. It can also help bend the elbow.",
  ],
  [/supinator/i, "Wrapped around the upper radius, this muscle turns the palm up when your elbow is bent."],
  [
    /supraspinatus/i,
    "This rotator cuff muscle helps start lifting your arm out to the side and steadies the head of the arm bone.",
  ],
  [
    /teres major/i,
    "From the lower shoulder blade it pulls your upper arm back toward your side and turns it inward.",
  ],
  [
    /rhomboid (major|minor)/i,
    "It draws the inner edge of your shoulder blade toward the spine, as when you squeeze your shoulder blades together.",
  ],
  [
    /subclavius/i,
    "This small link to the first rib draws the collarbone down and helps steady it as your shoulder moves.",
  ],
  [
    /extensor carpi radialis/i,
    "With your palm facing down, this muscle lifts the back of your hand and tips the wrist toward the thumb.",
  ],
  [
    /extensor carpi ulnaris/i,
    "With your palm facing down, it lifts the back of your hand and tips the wrist toward the little finger.",
  ],
  [
    /flexor carpi radialis/i,
    "It bends your wrist toward the palm and pulls the hand a little to the thumb side.",
  ],
  [
    /flexor carpi ulnaris/i,
    "It bends your wrist toward the palm and tips the hand toward the little finger.",
  ],
  [
    /palmaris longus/i,
    "Its long tendon tightens the sheet under the skin of the palm and helps bend the wrist.",
  ],
  [
    /extensor digitorum$/i,
    "Tendons fan out over the back of your hand. They straighten the four fingers to open a grip.",
  ],
  [
    /extensor indicis/i,
    "This extra tendon lets you straighten the index finger to point while the others stay curled.",
  ],
  [
    /extensor digiti minimi/i,
    "This tendon helps straighten the little finger separately from its neighbors.",
  ],
  [
    /flexor digitorum superficialis/i,
    "Each tendon splits at a finger and bends its middle joint, as when holding a handle.",
  ],
  [
    /flexor digitorum profundus/i,
    "These deep tendons run to the fingertips. Their pull curls the last joint of each finger around an object.",
  ],
  [/extensor pollicis brevis/i, "It runs to the first bone of the thumb and straightens the knuckle."],
  [
    /extensor pollicis longus/i,
    "Its tendon reaches the tip of the thumb. It straightens the last joint when you release a pinch.",
  ],
  [
    /flexor pollicis longus/i,
    "Its tendon passes through the wrist to the tip of the thumb. It bends that last joint for a firm pinch.",
  ],
  [
    /flexor pollicis brevis/i,
    "In the fleshy pad at the base of the thumb, it bends the thumb at its knuckle.",
  ],
  [
    /abductor pollicis brevis/i,
    "It lifts the thumb out of the plane of the palm, making space to grasp something.",
  ],
  [
    /abductor pollicis longus/i,
    "Its tendon crosses the thumb side of the wrist. It draws the whole thumb away from the hand at its base.",
  ],
  [/adductor pollicis/i, "It draws the thumb toward the index finger. Try holding a key between them."],
  [/opponens pollicis/i, "It turns the base of the thumb across your palm so its pad can meet a fingertip."],
  [
    /dorsal interossei of .*hand/i,
    "These muscles between the hand bones spread the fingers apart around the middle finger.",
  ],
  [
    /palmar interossei of .*hand/i,
    "These muscles draw the fingers together toward the middle finger, as when holding a card between two fingers.",
  ],
  [
    /lumbricals of .*hand/i,
    "These small muscles let you bend at the knuckles while keeping the other finger joints straight.",
  ],
  [
    /abductor digiti minimi of .*hand/i,
    "At the outer edge of the palm it moves the little finger away from the ring finger.",
  ],
  [
    /flexor digiti minimi brevis of .*hand/i,
    "It bends the little finger at its knuckle, helping it wrap around a handle.",
  ],
  [
    /opponens digiti minimi of .*hand/i,
    "It turns the little finger side of your palm toward your thumb to cup your hand.",
  ],

  // Hip, lower leg and foot.
  [
    /gemellus|obturator internus/i,
    "Deep behind the hip, these short muscles work together to turn the thigh outward and steady the joint.",
  ],
  [/obturator externus/i, "It passes under the hip joint and pulls on the thigh bone to turn it outward."],
  [
    /pectineus/i,
    "This short muscle at the top of the inner thigh helps lift your leg and draw it toward the other leg.",
  ],
  [
    /piriformis/i,
    "This deep muscle turns a straight thigh outward. With the hip bent, it helps move the knee to the side.",
  ],
  [
    /quadratus femoris/i,
    "This flat muscle behind the hip pulls across the upper thigh bone, rolling the thigh outward.",
  ],
  [
    /plantaris/i,
    "A small muscle with a long tendon down the calf. It helps a little with bending the knee and pointing the foot.",
  ],
  [
    /popliteus/i,
    "It helps start knee bending from a straight stance by turning the thigh slightly over the planted leg.",
  ],
  [
    /extensor digitorum longus/i,
    "From the front of the shin it lifts the foot and straightens the four smaller toes, helping them clear the ground.",
  ],
  [
    /extensor hallucis brevis/i,
    "This short pull across the top of your foot straightens the big toe at its base.",
  ],
  [
    /extensor hallucis longus/i,
    "A long tendon over the ankle lifts the big toe, including the joint at its tip. It also helps lift the foot.",
  ],
  [
    /flexor accessorius/i,
    "This muscle in the sole pulls on a long tendon from the leg to help curl the four smaller toes.",
  ],
  [
    /flexor digitorum brevis/i,
    "From the heel it fans out to the four smaller toes and bends their middle joints.",
  ],
  [
    /flexor digitorum longus/i,
    "It passes behind the inner ankle to reach the tips of the four smaller toes. It curls them toward the sole.",
  ],
  [
    /flexor hallucis longus/i,
    "It passes behind the ankle and under the foot to bend the tip of the big toe as you push off.",
  ],
  [
    /flexor hallucis brevis/i,
    "Under the ball of the foot, this muscle presses the big toe down at its base.",
  ],
  [/abductor hallucis/i, "Along the inner edge of the foot, it pulls the big toe away from the second toe."],
  [
    /adductor hallucis/i,
    "It pulls the big toe toward the second toe. Its two heads approach from different directions beneath the forefoot.",
  ],
  [
    /lumbrical of .*foot/i,
    "This small muscle bends a toe at the ball of the foot while straightening the joints closer to its tip.",
  ],
  [
    /plantar interosseous of .*foot/i,
    "Between the bones of the forefoot, it draws a smaller toe toward the second toe.",
  ],
  [
    /abductor digiti minimi of .*foot/i,
    "Along the outside of the sole, it pulls the little toe away from the fourth toe.",
  ],
  [/flexor digiti minimi brevis of .*foot/i, "This short muscle presses the little toe down at its base."],
  [
    /opponens digiti minimi of .*foot/i,
    "This variable slip lies under the little toe side of the foot. It can help draw the fifth metatarsal toward the sole.",
  ],

  // Trunk, spine, pelvic floor and neck.
  [
    /external oblique$/i,
    "This sheet runs from the lower ribs toward the pelvis. It helps brace the abdomen and turn your chest toward the opposite side.",
  ],
  [
    /diaphragm$/i,
    "As this dome contracts it descends, making more space inside the chest so air can flow into the lungs.",
  ],
  [
    /transversus thoracis/i,
    "It pulls the rib cartilages toward the back of the breastbone and can help narrow the chest as you breathe out.",
  ],
  [
    /levatores costarum/i,
    "These small slips run from the spine to the ribs below. They can lift those ribs.",
  ],
  [
    /serratus posterior inferior/i,
    "These fibres run from the lower spine to the lower ribs. They may help sense rib movement. Their role in breathing is uncertain.",
  ],
  [
    /serratus posterior superior/i,
    "This sheet links the base of the neck to the upper ribs. It may help sense rib movement. Its role in breathing is uncertain.",
  ],
  [
    /(cervical|lumbar|thoracic) rotator/i,
    "This short diagonal pull links nearby vertebrae. It helps steady the spine and turn it toward the opposite side.",
  ],
  [
    /iliocostalis/i,
    "This outer column of back muscle follows the ribs. It helps you straighten up and bend to one side.",
  ],
  [
    /longissimus capitis/i,
    "This long band behind the neck tips the head back. One side can also turn the head toward that shoulder.",
  ],
  [
    /longissimus (cervicis|thoracis)/i,
    "This long column beside the spine helps you straighten up. One side can bend the spine sideways.",
  ],
  [
    /semispinalis/i,
    "A deep diagonal layer that helps you straighten the spine. A pull on one side helps turn it toward the other side.",
  ],
  [
    /\bspinalis\b/i,
    "These fibres run close to the ridge of the spine. They bring the backs of the vertebrae closer as you straighten up.",
  ],
  [
    /splenius/i,
    "These slanting fibres help tip the head back. One side can turn your face toward the same shoulder.",
  ],
  [
    /intertransversari/i,
    "Short links between the side projections of neighboring vertebrae guide small sideways bends.",
  ],
  [
    /interspinal/i,
    "These short links between the bumps down the back of your spine help straighten it a little at a time.",
  ],
  [
    /\bcoccygeus$/i,
    "At the back of the pelvic floor it helps support the pelvic organs and steady the tailbone.",
  ],
  [
    /iliococcygeus/i,
    "This thin sheet makes up part of the pelvic floor. It helps hold the pelvic organs up against pressure from above.",
  ],
  [
    /pubococcygeus/i,
    "Running back from the pubic bone, it helps lift the pelvic floor to support the organs above it.",
  ],
  [
    /puborectalis/i,
    "This sling draws the rectum forward, keeping a bend at its outlet. Relaxing the sling helps stool pass.",
  ],
  [
    /external anal sphincter/i,
    "This ring lets you consciously tighten the outlet of the anal canal to help hold stool in.",
  ],
  [
    /superficial perineal muscle/i,
    "This is a regional label for superficial muscle below the pelvic floor. These muscles help support tissues around the pelvic openings.",
  ],
  [
    /longus colli/i,
    "These deep fibres run up the front of the neck vertebrae and help bend your neck forward.",
  ],
  [
    /longus capitis/i,
    "This muscle reaches the base of the skull from the front of the neck vertebrae. It helps tip your head forward.",
  ],
  [
    /obliquus capitis inferior/i,
    "At the top of the spine it turns the first neck vertebra on the second, moving the head toward the same side.",
  ],
  [
    /obliquus capitis superior/i,
    "This small link to the skull helps tip your head back and toward the same side.",
  ],
  [
    /rectus capitis anterior/i,
    "It connects the first neck vertebra to the underside of your skull and helps you nod forward.",
  ],
  [
    /rectus capitis posterior major/i,
    "A short pull behind the skull helps tip your head back and turn it toward this side.",
  ],
  [
    /rectus capitis posterior minor/i,
    "Just beside the midline, it draws the back of your skull toward the first neck vertebra to tip your head back.",
  ],
  [
    /rectus capitis lateralis/i,
    "Beside the first neck vertebra, it helps tilt your head toward the same shoulder.",
  ],
  [
    /scalenus (anterior|medius)/i,
    "It helps bend your neck sideways. With the neck steady it can lift the first rib during a deep breath.",
  ],
  [
    /scalenus posterior/i,
    "This muscle helps bend your neck sideways. With the neck steady it can raise the second rib as you breathe in.",
  ],
  [
    /sternocleidomastoid/i,
    "It runs from the breastbone and collarbone to just behind your ear. One side tilts the head toward it and turns the face away.",
  ],
  [
    /platysma/i,
    "This thin sheet under the skin tightens the front of the neck and can draw the corners of the mouth down.",
  ],

  // Eyes, floor of the mouth, palate and larynx.
  [
    /levator palpebrae superioris/i,
    "It lifts the upper eyelid to open the eye. When it relaxes the lid can drop.",
  ],
  [/lateral rectus$/i, "On the outer side of the eye, its pull turns your gaze away from your nose."],
  [
    /medial rectus$/i,
    "On the side facing the nose, it turns the eye inward. Both eyes do this together to look at something close.",
  ],
  [
    /superior rectus$/i,
    "Running over the eyeball, it helps you look up, particularly when you are already looking outward.",
  ],
  [
    /inferior rectus$/i,
    "It pulls from below the eye to direct your gaze downward, especially when the eye is turned outward.",
  ],
  [
    /superior oblique$/i,
    "A tendon turns around a pulley near the nose. Its pull helps you look down when the eye is turned inward.",
  ],
  [
    /inferior oblique$/i,
    "It curves under the eyeball and helps lift your gaze when the eye is turned inward.",
  ],
  [
    /digastric/i,
    "This two-part muscle helps lower your jaw. With the jaw steady, it can raise the hyoid bone under the tongue.",
  ],
  [/geniohyoid/i, "From the chin it draws the hyoid bone forward and up as you swallow."],
  [
    /mylohyoid/i,
    "This muscular floor beneath the tongue lifts the floor of the mouth as you begin to swallow.",
  ],
  [
    /omohyoid/i,
    "A two-part strap running toward the shoulder blade pulls the hyoid bone down and helps hold it steady.",
  ],
  [
    /sternohyoid/i,
    "This strap leads down to the breastbone. It lowers the hyoid bone after the lift of a swallow.",
  ],
  [
    /sternothyroid/i,
    "This strap pulls the voice box back down toward the breastbone after it rises during swallowing.",
  ],
  [/stylohyoid/i, "It draws the hyoid bone up and back toward the skull as you swallow."],
  [
    /thyrohyoid/i,
    "It brings the voice box and hyoid closer. With the hyoid held steady it can lift the voice box during a swallow.",
  ],
  [
    /genioglossus/i,
    "This fan of muscle runs from the chin into the tongue. Different fibres push the tongue forward or lower its middle.",
  ],
  [
    /hyoglossus/i,
    "This sheet draws the sides of your tongue down toward the hyoid bone and helps retract the tongue.",
  ],
  [
    /levator veli palatini/i,
    "It raises the soft palate to help close the passage into the nose as you swallow.",
  ],
  [
    /tensor veli palatini/i,
    "It tightens the soft palate and helps open the tube between the throat and the middle ear.",
  ],
  [
    /uvular muscle/i,
    "It shortens the uvula and thickens the middle of the soft palate to help seal off the nasal passage.",
  ],
  [
    /aryepiglotticus/i,
    "Along the edge of the entrance to the voice box, this muscle helps narrow the opening during swallowing.",
  ],
  [
    /lateral crico-arytenoid/i,
    "It turns a small cartilage at the back of the voice box to bring the vocal folds toward each other for speech.",
  ],
  [/posterior crico-arytenoid/i, "It swings the vocal folds apart to open the airway when you breathe in."],
  [
    /oblique arytenoid/i,
    "These crossing fibres draw the two cartilages at the back of the voice box together and help narrow its entrance.",
  ],
  [
    /transverse arytenoid/i,
    "It brings the two cartilages behind the vocal folds together, closing the back of the gap between them.",
  ],
  [
    /cricothyroid/i,
    "It tilts the cartilage at the front of the voice box. This stretches the vocal folds and can raise the pitch of your voice.",
  ],
  [
    /thyro-arytenoid/i,
    "It shortens the vocal folds by drawing their ends closer, helping change their tension as you speak.",
  ],
  [
    /vocalis/i,
    "It runs alongside the edge of a vocal fold and makes fine adjustments to its tension during speech.",
  ],
];
