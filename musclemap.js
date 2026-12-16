// Kinetic muscle map. The body art is drawn for this app. It does not copy
// react-body-highlighter: those shapes are coarse polygons with no side view.
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var W = 200;
  var CX = 100;
  var FULL = { x: 0, y: -6, w: 200, h: 432 };

  var META = {
    "upper-traps": ["Upper trapezius", "neck", "surface", "front back left right"],
    "mid-traps": ["Middle trapezius", "upper-back", "surface", "back"],
    "lower-traps": ["Lower trapezius", "upper-back", "surface", "back"],
    "levator-scapulae": ["Levator scapulae", "neck", "deep", "back left right"],
    "rhomboids": ["Rhomboids", "upper-back", "deep", "back"],
    "scm": ["Sternocleidomastoid", "neck", "surface", "front left right"],
    "deep-neck-flexors": ["Deep neck flexors", "neck", "deep", "front left right"],
    "suboccipitals": ["Suboccipitals", "neck", "deep", "back"],
    "deltoid": ["Deltoid", "shoulder", "surface", "front back left right"],
    "rotator-cuff": ["Rotator cuff", "shoulder", "deep", "back left right"],
    "serratus-anterior": ["Serratus anterior", "chest", "surface", "front left right"],
    "pec-major": ["Pectoralis major", "chest", "surface", "front left right"],
    "pec-minor": ["Pectoralis minor", "chest", "deep", "front"],
    "lats": ["Latissimus dorsi", "upper-back", "surface", "back left right"],
    "teres-major": ["Teres major", "upper-back", "surface", "back"],
    "biceps": ["Biceps", "arm", "surface", "front left right"],
    "brachialis": ["Brachialis", "arm", "deep", "front left right"],
    "triceps": ["Triceps", "arm", "surface", "back left right"],
    "forearm-flexors": ["Forearm flexors", "forearm", "surface", "front left right"],
    "forearm-extensors": ["Forearm extensors", "forearm", "surface", "back left right"],
    "rectus-abdominis": ["Rectus abdominis", "abs", "surface", "front left right"],
    "obliques": ["Obliques", "abs", "surface", "front left right"],
    "transverse-abdominis": ["Transverse abdominis", "abs", "deep", "front left right"],
    "erector-spinae": ["Erector spinae", "lower-back", "surface", "back"],
    "multifidus": ["Multifidus", "lower-back", "deep", "back"],
    "ql": ["Quadratus lumborum", "lower-back", "deep", "back left right"],
    "glute-max": ["Gluteus maximus", "hip", "surface", "back left right"],
    "glute-med": ["Gluteus medius", "hip", "surface", "back left right"],
    "glute-min": ["Gluteus minimus", "hip", "deep", "back left right"],
    "piriformis": ["Piriformis", "hip", "deep", "back"],
    "tfl": ["Tensor fasciae latae", "hip", "surface", "front left right"],
    "iliopsoas": ["Iliopsoas (hip flexors)", "hip", "deep", "front"],
    "adductors": ["Adductors", "thigh-front", "surface", "front"],
    "it-band": ["IT band", "thigh-front", "surface", "left right"],
    "rectus-femoris": ["Rectus femoris", "thigh-front", "surface", "front left right"],
    "vastus-lateralis": ["Vastus lateralis", "thigh-front", "surface", "front left right"],
    "vmo": ["Vastus medialis (VMO)", "thigh-front", "surface", "front"],
    "biceps-femoris": ["Biceps femoris (outer hamstring)", "thigh-back", "surface", "back left right"],
    "medial-hamstrings": ["Medial hamstrings", "thigh-back", "surface", "back"],
    "gastrocnemius": ["Gastrocnemius", "lower-leg", "surface", "back left right"],
    "soleus": ["Soleus", "lower-leg", "deep", "back left right"],
    "tibialis-anterior": ["Tibialis anterior", "lower-leg", "surface", "front left right"],
    "peroneals": ["Peroneals", "lower-leg", "surface", "left right"],
    "tibialis-posterior": ["Tibialis posterior", "lower-leg", "deep", "back"],
    "plantar-fascia": ["Plantar fascia", "foot", "deep", "back"],
  };

  var REGIONS = {
    "neck": "Neck",
    "shoulder": "Shoulder",
    "chest": "Chest",
    "upper-back": "Upper back",
    "arm": "Upper arm",
    "forearm": "Forearm",
    "abs": "Abs",
    "lower-back": "Lower back",
    "hip": "Hip",
    "thigh-front": "Front of thigh",
    "thigh-back": "Back of thigh",
    "lower-leg": "Lower leg",
    "foot": "Foot",
  };

  var TRUNK = ["chest", "abs", "upper-back", "lower-back", "hip"];

  var VIEWS = [
    { key: "front", label: "Front", angle: 0, art: "front", mirror: false, depth: 4 },
    { key: "right", label: "Right side", angle: 90, art: "side", mirror: false, depth: 6 },
    { key: "back", label: "Back", angle: 180, art: "back", mirror: false, depth: 4 },
    { key: "left", label: "Left side", angle: 270, art: "side", mirror: true, depth: 6 },
  ];

  // Art. Points are "x,y" pairs on a 200 x 440 board. A "!" marks a sharp
  // corner, "|" starts a new outline. Front and back art is the half on the
  // viewer's left (x < 100) and is mirrored. Fibres: [a0x,a0y,a1x,a1y, b0x,b0y,b1x,b1y, count, bend].

  var ART = {};

  ART.front = {
    sym: true,
    blocks: [
      {
        sil:
          "100,17 91,19 85,25 82,35 82,46 84,56 87,64 90,69 89,77 88,84 80,89 68,92 58,95 60,104 64,118 66,130 68,150 70,172 71,190 69,206 65,224 62,244 62,262 64,284 68,306 72,324 73,338 71,352 72,372 76,392 77,404 72,412 70,418 78,422 90,422 94,414 93,400 91,380 89,358 89,340 91,324 94,304 96,282 98,262 100,256",
        parts: [
          { id: "upper-traps", p: "88,73! 87,83 80,88.5 68,91.5 59,94.5! 69,94 79,92 85,89", f: [[88, 72, 86, 88, 58, 94, 70, 94, 5, 1]] },
          { id: "scm", p: "85,59! 89,65 93,74 96.5,83 98.6,90.5! 94,90.5 91,85.5 88,77 84.5,66", f: [[84, 58, 85, 63, 99, 91, 94, 91, 4, 0]] },
          { id: "deep-neck-flexors", p: "93.5,69 98.8,69 98.8,87 94.5,87", f: [[93.5, 69, 99, 69, 94.5, 87, 99, 87, 3, 0]] },
          { id: "pec-minor", p: "63,102! 69,107 76,115 83,124 81,130 73,124 66,114 62,107", f: [[63, 102, 63, 102, 85, 122, 79, 131, 5, 0]] },
          { id: "transverse-abdominis", p: "98.8,147 86,148 76,154 72,166 72,190 70,210 76,226 88,240 98.8,248", f: [[68, 150, 68, 244, 100, 150, 100, 248, 10, 0]] },
          { id: "iliopsoas", p: "94.5,176 90.5,178 87.5,194 84.5,214 81.5,234 81.5,250 85,264! 89,256 91.5,236 94.5,212 97,190|71,211! 77,213 82.5,225 85,245 84.5,258 79,244 73,229", f: [[91, 176, 96.5, 178, 84, 264, 88, 262, 4, 0], [70, 211, 80, 213, 84.5, 258, 84.5, 258, 4, 0]] },
          { id: "pec-major", p: "98.8,93.5 90,93 80,94 70,96 63.5,100 60,106 59,113! 63,122 69,132 77,138.5 86,140.5 94,139 98.8,136", f: [[98.8, 93, 98.8, 137, 59, 112, 61, 120, 13, 2]] },
          { id: "serratus-anterior", p: "65,127 69.5,132 69.5,136 74.5,140 71,144 75.5,149 71,152 74.5,158 70,160 72,166 67.5,168 66.5,150", f: [[64, 128, 66, 168, 78, 134, 77, 164, 6, 0]] },
          { id: "rectus-abdominis", p: "98.8,141.5 92,141.5 87.5,144 87,163 98.8,163.5|98.8,166.5 87,166.5 86.5,187 98.8,187.5|98.8,190.5 86.5,190.5 86.5,211 98.8,211.5|98.8,214.5 86.5,214.5 87.5,232 91.5,244 98.8,252", f: [[86, 141, 99, 141, 86, 252, 99, 252, 6, 0]] },
          { id: "obliques", p: "85,143 78,145 71.5,151 70.5,160 71.5,175 71.5,190 69.5,205 67.5,217 72.5,224 80,232 86,244! 85,222 84,200 84,180 84,160", f: [[64, 140, 68, 214, 88, 168, 88, 252, 10, 1]] },
          { id: "adductors", p: "98.6,256 95,252.5 89,253 84,257 81,264 82.5,280 86.5,298 90.5,315! 93,300 96,282 98.6,266", f: [[98, 254, 98.6, 270, 81, 262, 90, 316, 7, 0]] },
          { id: "rectus-femoris", p: "80,236! 77.5,246 75.5,262 75.5,282 77.5,302 80,318 83,326! 86,316 87,296 86.5,274 84,254", f: [[81, 240, 84, 322, 74, 256, 77, 338, 8, 0], [81, 240, 84, 322, 88.5, 256, 89, 338, 8, 0]] },
          { id: "vastus-lateralis", p: "70,246 66,256 63.5,272 63.5,290 66,308 71,322 77,330! 79,322 77,306 75.5,288 75.5,270 76.5,256 74,248", f: [[70, 244, 63, 300, 80, 278, 79, 334, 8, 0]] },
          { deco: "band", p: "71,221 75,224 80,240 86,262 92,286 96,306 97.4,326 94.5,327 92.5,310 87.5,290 80.5,266 74.5,246 70,230" },
          { id: "vmo", p: "90.5,290 86.5,298 84.5,310 85,321 88,329! 92,326 94,316 94.2,302 93.4,293", f: [[95, 288, 95, 318, 84, 308, 88, 334, 6, 0]] },
          { id: "tfl", p: "73,219! 68.5,224 64.5,236 63.5,250 65,262 68.5,268! 70.5,254 72.5,238", f: [[73, 218, 69, 222, 65, 266, 69, 268, 4, 0]] },
          { deco: "bone", p: "82,330 78.5,334 78.5,342 82,347 85.5,342 85.5,334" },
          { id: "tibialis-anterior", p: "76.5,348 73.5,356 73.5,370 76,384 81,396 85,405! 84,394 81,380 79.5,364 79.5,352", f: [[74, 350, 79.5, 350, 84, 404, 85, 404, 4, 0]] },
        ],
      },
      {
        sil:
          "60,94 52,96.5 45,103 42,113 41,124 40,140 37,160 35,178 32.5,195 30.5,212 30,235 31,254 29,262 27.5,272 28.5,283 31.5,290 35,290.5 37.5,283 39,272 40.5,262 41,256 44,236 48.5,210 52,192 55.5,174 59.5,152 63,130 62.5,110",
        parts: [
          { id: "deltoid", p: "60,93.5! 53,95.5 46.5,101.5 42.5,110 41.5,122 43,134 46.5,143 50,148! 53,139 56,126 59,114 62,104", f: [[63, 95, 44, 104, 50, 148, 50, 148, 9, 0]] },
          { id: "brachialis", p: "46,148 43,160 43,174 47,186 52,192! 54,184 52.5,170 50.5,156", f: [[44, 150, 50, 150, 51, 192, 52, 192, 4, 0]] },
          { id: "biceps", p: "57.5,116 52.5,122 48.5,136 46.5,152 47,168 49.5,180 52,188! 55,178 57,162 58.5,144 59.5,128", f: [[49, 120, 59, 118, 51.5, 186, 53, 186, 5, 0]] },
          { id: "forearm-flexors", p: "40,177 35.5,187 32.5,200 31.5,218 31.5,236 33.5,251! 36.5,236 38.5,218 41,200 44,186|51.5,187 46.5,193 42.5,205 39.5,221 38.5,239 39.5,254! 42.5,242 45.5,226 48.5,210 50.5,198", f: [[36, 178, 44, 184, 32, 250, 34, 252, 4, 0], [44, 190, 52, 190, 38, 254, 40, 254, 5, 0]] },
        ],
      },
    ],
  };

  ART.back = {
    sym: true,
    blocks: [
      {
        sil:
          "100,17 91,19 85,25 82,35 82,46 84,56 87,64 90,69 89,77 88,84 80,89 68,92 58,95 60,104 64,118 66,130 68,150 70,172 71,190 69,206 65,224 62,244 62,262 64,284 68,306 72,324 73,338 70.5,352 71,370 75,388 77,400 76,410 77,418 82,422 90,422 93,416 93,402 91,384 91,360 89,340 91,324 94,304 96,282 98,262 100,258",
        parts: [
          { id: "suboccipitals", p: "98.8,51 93,52 88.5,56 90.5,61.5 98.8,62", f: [[99, 52, 99, 61, 88, 55, 90, 61, 3, 0]] },
          { id: "levator-scapulae", p: "91,62 88,65 85,77 82,90 80,98! 83,100 86,88 89,76 92.5,66", f: [[90, 62, 92.5, 66, 80, 98, 83, 100, 3, 0]] },
          { id: "rhomboids", p: "98.8,100 88,100! 85.5,115 83.5,132! 98.8,127", f: [[99, 98, 99, 128, 88, 104, 83, 136, 5, 0]] },
          { id: "rotator-cuff", p: "86,95.5 76,94.5 66,95.5 60.5,98.5 66,101 76,101 86,101|85,105 74,103 66.5,104 62.5,110 63.5,120 68,130 76,138 83,141 84.5,124", f: [[86, 95, 86, 101, 60, 99, 60, 100, 3, 0], [85, 104, 83, 142, 62, 112, 62, 118, 6, 1]] },
          { id: "multifidus", p: "98.8,184 95,186 93,206 93,228 95,246 98.8,252", f: [[99, 180, 99, 250, 92, 192, 92, 262, 7, 0]] },
          { id: "ql", p: "88,176 84,178 80,192 78,208 77.5,220 84,222 90,218 91,198", f: [[83, 176, 89, 176, 77, 222, 90, 222, 4, 0]] },
          { id: "glute-min", p: "86,221 76,219.5 69,225 65,236 66,246! 74,240 82,234", f: [[88, 221, 66, 228, 66, 246, 66, 246, 6, 0]] },
          { id: "piriformis", p: "96.5,246 87,246 77,249 67,254! 76,257.5 87,257.5 96.5,256", f: [[97, 246, 97, 256, 67, 254, 67, 254, 4, 0]] },
          { id: "lats", p: "61,122! 66,128 74,136 82,143 89,150 94,162 96,178 95,194 88,204 76,212 70.5,206 69.5,190 68.5,170 66.5,150 63.5,134", f: [[97, 150, 78, 214, 61, 122, 62.5, 127, 12, 3]] },
          { id: "erector-spinae", p: "98.8,118 96.5,120 95,140 93.5,165 90,190 88,212 89.5,232 94,246 98.8,250", f: [[88, 120, 99, 120, 88, 250, 99, 250, 4, 0]] },
          { id: "upper-traps", p: "98.8,57 94,59.5 91.5,69 88.5,79 81,86.5 69,91 58.5,95! 64.5,97 76,98 88,97 98.8,96", f: [[99, 57, 99, 94, 58, 95, 66, 97, 8, 2]] },
          { id: "mid-traps", p: "98.8,98.5 88,99.5 76,100.5 64,100.5 60.5,103! 70,108 84,112 98.8,113.5", f: [[99, 98, 99, 114, 60, 101, 64, 105, 5, 0]] },
          { id: "lower-traps", p: "98.8,115.5 90,114.5 82,114.5 78.5,117! 84,126 90,142 96,159 98.8,170!", f: [[99, 115, 99, 171, 78, 116, 80, 118, 6, 0]] },
          { id: "teres-major", p: "79.5,140.5 73,138 66,131 61,123.5! 63,131.5 68.5,140 75,146 80.5,146", f: [[80.5, 140, 80, 146, 61, 123, 62, 128, 4, 0]] },
          { id: "glute-med", p: "88,216 80,213.5 72,216.5 66,223.5 63,234 64,246! 70,242 78,238 86,235.5 92,232", f: [[92, 216, 64, 226, 64, 246, 66, 246, 7, 0]] },
          { id: "glute-max", p: "98.5,234 92,232 84,235 76,241 69,249 65.5,259! 67,271 72,280 81,285.5 90,285.5 96.5,281 98.5,262", f: [[98, 230, 98, 276, 64, 258, 72, 300, 10, 0]] },
          { id: "tibialis-posterior", p: "80.5,348 78.5,366 80,384 83,394! 86,384 87,366 85,348", f: [[79, 348, 86, 348, 82, 394, 84, 394, 3, 0]] },
          { id: "soleus", p: "73,358 71.5,372 74,386 80,394! 86,394 92,386 93,372 91.5,358 87,368 82,370 77,368", f: [[71, 360, 93, 360, 82, 398, 86, 398, 7, 0]] },
          { id: "biceps-femoris", p: "73.5,285 68.5,296 67.5,312 69.5,328 74,342! 79,330 81.5,312 82,296 80,287", f: [[71, 286, 80, 290, 74, 342, 76, 342, 4, 0]] },
          { id: "medial-hamstrings", p: "93,285 87,286 83.5,296 83.5,316 85.5,334 88,344! 91.5,334 94,316 95.5,298", f: [[84, 288, 94, 288, 87, 344, 89, 344, 4, 0]] },
          { id: "gastrocnemius", p: "76,340 71.5,349 70.5,364 74,379! 79,373 81,358 80,346|87,340 83,346 82,362 84.5,382! 89.5,376 92.3,362 91.3,348", f: [[73, 340, 80, 342, 74, 379, 79, 374, 4, 0], [83, 342, 91.5, 342, 84.5, 382, 89.5, 377, 4, 0]] },
          { deco: "tendon", p: "80.5,384 79.5,398 80.5,408 86,408 86.5,398 85.5,384" },
          { id: "plantar-fascia", p: "78,410 77.5,416 81,421 89,421 92,416 91.5,410 85,408", f: [[77, 408, 92, 408, 77, 422, 92, 422, 5, 0]] },
        ],
      },
      {
        sil:
          "60,94 52,96.5 45,103 42,113 41,124 40,140 37,160 35,178 32.5,195 30.5,212 30,235 31,254 29,262 27.5,272 28.5,283 31.5,290 35,290.5 37.5,283 39,272 40.5,262 41,256 44,236 48.5,210 52,192 55.5,174 59.5,152 63,130 62.5,110",
        parts: [
          { id: "deltoid", p: "60,94 54,96 47,101 42.5,110 41.5,122 43,134 46.5,143 50,148! 53,138 56,124 60,112 64,103", f: [[64, 101, 44, 104, 50, 148, 50, 148, 8, 0]] },
          { id: "triceps", p: "62,104 56,106 49,113 45,124 43,140 43,156 45.5,170 50,178! 53,172 56,158 59,140 61,122", f: [[62, 104, 46, 118, 50, 178, 53, 172, 6, 0]] },
          { id: "forearm-extensors", p: "47,182 41,190 37,204 34,222 33,240 34,254! 38,244 41,226 45,210 49,196 52,188", f: [[41, 186, 52, 188, 33, 252, 37, 252, 5, 0]] },
        ],
      },
    ],
  };

  ART.side = {
    sym: false,
    blocks: [
      {
        sil:
          "98,18 108,20 115,26 118,35 119,43 123,50 119.5,54 119.5,60 117,64 116,70 111,74 105,75 108,82 111,90 118,97 123,108 125,120 124,132 120,142 117,152 117,166 119,182 121,198 121,214 119,228 115.5,242 115,254 118,268 118,288 115,306 113,322 111.5,336 110,346 108,362 105,380 104,394 106,404 114,409 124,413 128,418 126,422 94,422 89,417 89,408 91,396 92,384 90,370 87,356 86,344 88,330 89,314 87,298 84,282 80,268 76.5,252 76.5,238 79,224 84,210 86,196 85,180 83,160 81,140 80,122 81,106 85,94 89,84 89,74 85.5,64 80.5,52 79,40 82,28 89,21",
        parts: [
          { id: "levator-scapulae", p: "92,68 95,70 97,82 96.5,92! 93.5,90 92,80", f: [[92, 68, 95, 70, 94, 92, 96.5, 92, 3, 0]] },
          { id: "deep-neck-flexors", p: "100,64 104,66 105,78 104.5,88 100.5,88 100,76", f: [[100, 64, 104, 64, 100, 88, 104.5, 88, 3, 0]] },
          { id: "transverse-abdominis", p: "96,150 114,150 118,170 120,200 118,226 112,240 98,226 92,206 94,180", f: [[90, 152, 90, 240, 121, 152, 121, 240, 10, 0]] },
          { id: "ql", p: "84.5,178 89.5,180 91.5,198 89.5,214 84.5,216 83.5,196", f: [[84, 178, 90, 178, 84, 216, 90, 216, 3, 0]] },
          { id: "glute-min", p: "88,218 98,216 104,224 102,236 94,238 88,232", f: [[86, 218, 104, 222, 98, 240, 98, 240, 5, 0]] },
          { id: "soleus", p: "90,362 97,362 100,376 98,390 93.5,394 92,384", f: [[90, 362, 99, 362, 93, 394, 97, 394, 4, 0]] },
          { id: "upper-traps", p: "86,64.5! 89,72 91.5,80 96,88 100,92! 91,95 86.5,94 86,84 87,74", f: [[86, 64, 86, 92, 100, 92, 100, 92, 4, 0]] },
          { id: "scm", p: "92,56! 96,60 102,70 108,80 113,90! 108,91 102,80 96,70 91,62", f: [[91, 56, 92, 62, 113, 90, 108, 91, 4, 0]] },
          { id: "pec-major", p: "106,96 112,95 118,98 122,106 124,118 123,128 119,136 113,138 110,128 109,114 108,104", f: [[116, 96, 121, 137, 108, 110, 109, 116, 7, 2]] },
          { id: "serratus-anterior", p: "110,132 115,134 114,140 118,144 114,148 118,153 113,156 116,162 111,164 109,150", f: [[106, 132, 108, 164, 120, 136, 119, 164, 5, 0]] },
          { id: "lats", p: "84,106 88,110 90,126 92,146 94,168 93,186 89,198 84,204 82,186 82,160 81,136 81,118", f: [[82, 206, 94, 190, 88, 108, 90, 112, 6, 0]] },
          { id: "obliques", p: "100,146 108,144 116,148 117,166 119,184 120,204 118,222 114,236 106,232 96,222 92,208 94,188 96,168", f: [[94, 138, 90, 210, 120, 170, 117, 244, 10, 0]] },
          { id: "rectus-abdominis", p: "116.5,142 120,146 118,158 119,174 121,192 121,212 118,228 115,242 113,240 115,226 117,208 117,190 116,172 115,156", f: [[115, 142, 120, 142, 113, 242, 117, 242, 2, 0]] },
          { id: "glute-max", p: "78,232 86,234 94,240 100,250 100,262 95,274 87,280 80,276 77,262 76.5,246", f: [[78, 230, 77, 272, 101, 252, 98, 276, 8, 0]] },
          { id: "glute-med", p: "84,212 92,210 100,212 106,220 106,234 100,242 90,240 82,234 80,224", f: [[80, 212, 106, 220, 98, 244, 98, 244, 7, 0]] },
          { id: "tfl", p: "106,222 111,224 114,234 113,248 109,258 104,256 104,242 104,230", f: [[107, 222, 112, 226, 104, 256, 108, 258, 4, 0]] },
          { id: "vastus-lateralis", p: "104,256 112,262 116,280 115,300 111,318 106,330 102,326 103,306 104,284", f: [[104, 254, 100, 300, 116, 286, 110, 334, 7, 0]] },
          { id: "rectus-femoris", p: "112,250 116,256 118,272 117,292 114,310 110,324 108,318 111,300 113,280 113,264", f: [[112, 250, 116, 254, 108, 322, 111, 322, 3, 0]] },
          { id: "biceps-femoris", p: "84,282 92,284 97,296 97,314 95,330 92,340 89,332 88,314 86,298", f: [[85, 282, 95, 286, 91, 340, 94, 338, 4, 0]] },
          { id: "it-band", p: "98,258 104,258 104,276 103,296 102,316 102,332 98,334 97,316 98,296 98,276", f: [[98, 256, 104, 256, 98, 334, 102, 334, 3, 0]] },
          { deco: "bone", p: "109,328 112,332 112,342 109,346 107,338" },
          { id: "gastrocnemius", p: "88,340 94,342 97,352 98,366 96,378 92,386 89,376 87,362 86,350", f: [[87, 340, 95, 342, 91, 386, 95, 380, 4, 0]] },
          { id: "peroneals", p: "98,346 103,346 103,362 101,380 100,396 97,396 97,378 97,362", f: [[98, 346, 103, 346, 97, 396, 100, 396, 3, 0]] },
          { id: "tibialis-anterior", p: "104,344 109,348 108,362 106,378 104,394 102,394 103,376 104,360", f: [[104, 344, 109, 346, 102, 394, 104, 394, 3, 0]] },
          { deco: "tendon", p: "92,384 95,386 96,404 92,406 90,396" },
        ],
      },
      {
        limb: true,
        sil:
          "90,92 98,89 106,92 110,100 111,112 109,128 108,148 107,168 108,184 110,200 112,220 113,240 113,252 116,258 118,270 117,284 113,294 107,292 104,282 104,266 102,254 100,236 98,216 96,196 94,180 92,160 90,140 88,120 87,104",
        parts: [
          { id: "rotator-cuff", p: "88,96 96,92 104,94 106,102 100,108 92,108", f: [[88, 96, 88, 108, 106, 100, 106, 102, 4, 0]] },
          { id: "brachialis", p: "102,146 107,150 108,166 107,182 104,186 101,172", f: [[102, 146, 107, 148, 104, 186, 106, 186, 3, 0]] },
          { id: "deltoid", p: "88,94 94,90 102,90 108,94 111,104 110,116 106,128 102,136! 99,126 94,114 89,104", f: [[88, 96, 109, 94, 102, 136, 102, 136, 8, 0]] },
          { id: "triceps", p: "88,108 93,106 97,116 99,132 99,152 97,170 95,180! 92,166 91,148 89,128", f: [[88, 108, 94, 106, 94, 180, 96, 180, 4, 0]] },
          { id: "biceps", p: "104,116 109,124 109,140 108,156 107,170 106,182! 103,170 102,154 102,136 102,124", f: [[102, 118, 109, 122, 105, 182, 106, 182, 4, 0]] },
          { id: "forearm-extensors", p: "96,184 101,186 104,200 106,220 108,240 108,252! 104,244 102,226 99,206 96,194", f: [[95, 184, 101, 186, 104, 252, 108, 252, 4, 0]] },
          { id: "forearm-flexors", p: "105,184 108,192 111,206 113,224 114,244 112,252! 109,236 107,218 105,200", f: [[104, 184, 108, 188, 110, 252, 113, 252, 3, 0]] },
        ],
      },
    ],
  };

  // ─── Geometry ──────────────────────────────────────────────────────────────

  function parse(str) {
    return str.split("|").map(function (ring) {
      return ring.trim().split(/\s+/).map(function (tok) {
        var sharp = tok.charAt(tok.length - 1) === "!";
        var xy = (sharp ? tok.slice(0, -1) : tok).split(",");
        return { x: +xy[0], y: +xy[1], s: sharp };
      });
    });
  }

  function mirrorRings(rings) {
    return rings.map(function (ring) {
      return ring.map(function (p) {
        return { x: W - p.x, y: p.y, s: p.s };
      });
    });
  }

  function f1(n) {
    return Math.round(n * 10) / 10;
  }

  function smooth(ring) {
    var n = ring.length;
    var d = "M" + f1(ring[0].x) + " " + f1(ring[0].y);
    for (var i = 0; i < n; i++) {
      var p0 = ring[(i - 1 + n) % n];
      var p1 = ring[i];
      var p2 = ring[(i + 1) % n];
      var p3 = ring[(i + 2) % n];
      var c1x = p1.s ? p1.x : p1.x + (p2.x - p0.x) / 6;
      var c1y = p1.s ? p1.y : p1.y + (p2.y - p0.y) / 6;
      var c2x = p2.s ? p2.x : p2.x - (p3.x - p1.x) / 6;
      var c2y = p2.s ? p2.y : p2.y - (p3.y - p1.y) / 6;
      d += "C" + f1(c1x) + " " + f1(c1y) + " " + f1(c2x) + " " + f1(c2y) + " " + f1(p2.x) + " " + f1(p2.y);
    }
    return d + "Z";
  }

  function ringsPath(rings) {
    return rings.map(smooth).join("");
  }

  function silPath(str, sym) {
    var rings = parse(str);
    if (!sym) return ringsPath(rings);
    return rings
      .map(function (ring) {
        var first = ring[0];
        var last = ring[ring.length - 1];
        if (first.x === CX && last.x === CX) {
          var back = mirrorRings([ring.slice(1, -1)])[0].reverse();
          return smooth(ring.concat(back));
        }
        return smooth(ring) + smooth(mirrorRings([ring])[0]);
      })
      .join("");
  }

  function bboxOf(rings) {
    var b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    rings.forEach(function (ring) {
      ring.forEach(function (p) {
        b.x0 = Math.min(b.x0, p.x);
        b.y0 = Math.min(b.y0, p.y);
        b.x1 = Math.max(b.x1, p.x);
        b.y1 = Math.max(b.y1, p.y);
      });
    });
    return b;
  }

  function fibrePath(sets, flip) {
    var d = "";
    (sets || []).forEach(function (f) {
      var n = f[8];
      for (var i = 0; i < n; i++) {
        var t = (i + 0.5) / n;
        var ax = f[0] + (f[2] - f[0]) * t;
        var ay = f[1] + (f[3] - f[1]) * t;
        var bx = f[4] + (f[6] - f[4]) * t;
        var by = f[5] + (f[7] - f[5]) * t;
        var mx = (ax + bx) / 2;
        var my = (ay + by) / 2;
        var len = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)) || 1;
        var bend = f[9] * (t - 0.5) * 2;
        mx += (-(by - ay) / len) * bend;
        my += ((bx - ax) / len) * bend;
        if (flip) {
          ax = W - ax;
          bx = W - bx;
          mx = W - mx;
        }
        d += "M" + f1(ax) + " " + f1(ay) + "Q" + f1(mx) + " " + f1(my) + " " + f1(bx) + " " + f1(by);
      }
    });
    return d;
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────

  function svg(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function html(tag, cls, parent, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  }

  function data() {
    return window.MUSCLES || {};
  }

  function info(id) {
    var m = META[id];
    var d = data()[id] || {};
    if (!m) return null;
    return {
      id: id,
      name: d.name || m[0],
      region: d.region || m[1],
      layer: d.layer || m[2],
      views: Array.isArray(d.views) && d.views.length ? d.views : m[3].split(" "),
    };
  }

  function coveredIds(id) {
    var all = data();
    return Object.keys(META).filter(function (other) {
      var d = all[other];
      return other !== id && d && Array.isArray(d.coveredBy) && d.coveredBy.indexOf(id) !== -1;
    });
  }

  function takesOverIds(id) {
    var d = data()[id];
    return d && Array.isArray(d.takesOver) ? d.takesOver.filter(function (x) { return META[x]; }) : [];
  }

  function norm(a) {
    a = a % 360;
    if (a > 180) a -= 360;
    if (a <= -180) a += 360;
    return a;
  }

  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  var uid = 0;

  // ─── Mount ─────────────────────────────────────────────────────────────────

  function mount(root, options) {
    options = options || {};
    var prefix = "mm" + uid++;
    var state = {
      angle: 0,
      mode: options.mode === "stiff" ? "stiff" : "strengthen",
      deep: false,
      vb: { x: FULL.x, y: FULL.y, w: FULL.w, h: FULL.h },
      region: null,
      side: null,
      selected: null,
      group: [],
      over: [],
      anim: null,
    };
    var instances = [];

    root.classList.add("mm");
    root.innerHTML = "";

    var stage = html("div", "mm-stage", root);
    stage.tabIndex = 0;
    stage.setAttribute("role", "application");
    stage.setAttribute("aria-label", "Muscle map. Drag sideways or use the arrow keys to turn the body.");

    var board = svg("svg", { class: "mm-svg", preserveAspectRatio: "xMidYMid meet" }, stage);
    var defs = svg("defs", {}, board);
    var shade = svg("linearGradient", { id: prefix + "-shade", x1: "0", x2: "1", y1: "0", y2: "0" }, defs);
    svg("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": "0.10" }, shade);
    svg("stop", { offset: "0.45", "stop-color": "#fff", "stop-opacity": "0" }, shade);
    svg("stop", { offset: "1", "stop-color": "#000", "stop-opacity": "0.10" }, shade);

    var floor = svg("ellipse", { class: "mm-floor", cx: CX, cy: 422, rx: 36, ry: 5 }, board);
    var turn = svg("g", {}, board);

    var viewGroups = {};
    VIEWS.forEach(function (view) {
      var outer = svg("g", { class: "mm-view", "data-view": view.key }, turn);
      var inner = svg("g", view.mirror ? { transform: "matrix(-1 0 0 1 " + W + " 0)" } : {}, outer);
      viewGroups[view.key] = outer;
      buildView(view, inner);
    });

    var back = html("button", "mm-back", stage, "← Whole body");
    back.type = "button";
    var label = html("div", "mm-label", stage);
    var tip = html("div", "mm-tip", stage);

    var bar = html("div", "mm-bar", root);
    var prev = html("button", "mm-turn", bar, "‹");
    prev.type = "button";
    prev.setAttribute("aria-label", "Turn left");
    var dial = html("div", "mm-dial", bar);
    var dialText = html("span", "mm-dial-text", dial);
    var dots = html("span", "mm-dots", dial);
    VIEWS.forEach(function (v) {
      var dot = html("span", "mm-dot", dots);
      dot.dataset.view = v.key;
    });
    var next = html("button", "mm-turn", bar, "›");
    next.type = "button";
    next.setAttribute("aria-label", "Turn right");
    var layerBtn = html("button", "mm-layer", bar);
    layerBtn.type = "button";
    layerBtn.innerHTML = '<span class="mm-layer-knob"></span><span>Deep layer</span>';
    layerBtn.setAttribute("aria-pressed", "false");

    function buildView(view, parent) {
      var art = ART[view.art];
      var surface = svg("g", { class: "mm-surface" }, parent);
      var deepHits = [];
      var deepFills = [];

      art.blocks.forEach(function (block) {
        var host = block.limb ? svg("g", { class: "mm-limb" }, surface) : surface;
        var silD = silPath(block.sil, art.sym);
        svg("path", { class: "mm-skin", d: silD }, host);
        svg("path", { class: "mm-sheen", d: silD, fill: "url(#" + prefix + "-shade)" }, host);
        var under = svg("g", { class: "mm-under" }, host);

        var hits = svg("g", { class: "mm-hits" }, host);
        var fills = svg("g", { class: "mm-fills" }, host);
        block.parts.forEach(function (part) {
          var sides = art.sym ? ["a", "b"] : ["a"];
          sides.forEach(function (side) {
            var rings = parse(part.p);
            if (side === "b") rings = mirrorRings(rings);
            var d = ringsPath(rings);
            if (part.deco) {
              svg("path", { class: "mm-deco mm-deco-" + part.deco, d: d }, fills);
              return;
            }
            var m = info(part.id);
            var isDeep = m.layer === "deep";
            if (isDeep) svg("path", { d: d }, under);
            var hit = svg("path", { class: "mm-hit", d: d, "data-id": part.id, "data-side": side });
            var g = svg("g", { class: "mm-m" + (isDeep ? " mm-is-deep" : ""), "data-id": part.id, "data-side": side, "data-region": m.region });
            svg("path", { class: "mm-fill", d: d }, g);
            var clipId = prefix + "-c" + instances.length;
            var clip = svg("clipPath", { id: clipId }, defs);
            svg("path", { d: d }, clip);
            svg("path", { class: "mm-fibre", d: fibrePath(part.f, side === "b"), "clip-path": "url(#" + clipId + ")" }, g);
            if (isDeep) {
              deepHits.push(hit);
              deepFills.push(g);
            } else {
              hits.appendChild(hit);
              fills.appendChild(g);
            }
            var b = bboxOf(rings);
            if (view.mirror) b = { x0: W - b.x1, x1: W - b.x0, y0: b.y0, y1: b.y1 };
            instances.push({ view: view.key, id: part.id, side: view.mirror ? (side === "a" ? "b" : "a") : side, region: m.region, box: b, g: g, hit: hit });
          });
        });
      });

      var deep = svg("g", { class: "mm-deep" }, parent);
      var dh = svg("g", { class: "mm-hits" }, deep);
      var df = svg("g", { class: "mm-fills" }, deep);
      deepHits.forEach(function (n) { dh.appendChild(n); });
      deepFills.forEach(function (n) { df.appendChild(n); });
    }

    // ─── View, rotation and zoom ─────────────────────────────────────────────

    function currentView() {
      var best = VIEWS[0];
      var bestD = 999;
      VIEWS.forEach(function (v) {
        var d = Math.abs(norm(state.angle - v.angle));
        if (d < bestD) {
          bestD = d;
          best = v;
        }
      });
      return best;
    }

    function stageSize() {
      return { w: stage.clientWidth || 300, h: stage.clientHeight || 400 };
    }

    function fit(box) {
      var s = stageSize();
      var aspect = s.w / s.h;
      var w = box.w;
      var h = box.h;
      if (w / h < aspect) w = h * aspect;
      else h = w / aspect;
      return { x: box.x + box.w / 2 - w / 2, y: box.y + box.h / 2 - h / 2, w: w, h: h };
    }

    function fullBox() {
      return fit(FULL);
    }

    function zoomLevel() {
      return fullBox().w / state.vb.w;
    }

    function isZoomed() {
      return zoomLevel() > 1.3;
    }

    function clampVB(vb) {
      var full = fullBox();
      var w = Math.min(Math.max(vb.w, full.w / 7), full.w);
      var h = (w * full.h) / full.w;
      var cx = vb.x + vb.w / 2;
      var cy = vb.y + vb.h / 2;
      var minCx = full.x + w / 2;
      var maxCx = full.x + full.w - w / 2;
      var minCy = full.y + h / 2;
      var maxCy = full.y + full.h - h / 2;
      cx = Math.min(Math.max(cx, minCx), maxCx);
      cy = Math.min(Math.max(cy, minCy), maxCy);
      return { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
    }

    function regionBox(region, side, viewKey) {
      var b = null;
      instances.forEach(function (inst) {
        if (inst.view !== viewKey || inst.region !== region) return;
        if (side && inst.side !== side) return;
        if (!b) b = { x0: inst.box.x0, y0: inst.box.y0, x1: inst.box.x1, y1: inst.box.y1 };
        else {
          b.x0 = Math.min(b.x0, inst.box.x0);
          b.y0 = Math.min(b.y0, inst.box.y0);
          b.x1 = Math.max(b.x1, inst.box.x1);
          b.y1 = Math.max(b.y1, inst.box.y1);
        }
      });
      if (!b) return null;
      var pad = 10;
      var w = Math.max(b.x1 - b.x0 + pad * 2, 84);
      var h = Math.max(b.y1 - b.y0 + pad * 2, 84);
      var cx = (b.x0 + b.x1) / 2;
      var cy = (b.y0 + b.y1) / 2;
      return clampVB(fit({ x: cx - w / 2, y: cy - h / 2, w: w, h: h }));
    }

    function paintAngle() {
      var a = state.angle;
      var order = [];
      VIEWS.forEach(function (v) {
        var d = (norm(a - v.angle) * Math.PI) / 180;
        var c = Math.cos(d);
        var s = Math.sin(d);
        var g = viewGroups[v.key];
        if (c < 0.2) {
          g.style.display = "none";
          return;
        }
        g.style.display = "";
        var e = 100 - 100 * c + v.depth * s;
        g.setAttribute("transform", "matrix(" + c.toFixed(4) + " 0 0 1 " + e.toFixed(2) + " 0)");
        var o = Math.min(1, Math.max(0, (c - 0.3) / 0.5));
        g.style.opacity = o.toFixed(3);
        order.push({ g: g, c: c });
      });
      order.sort(function (x, y) { return x.c - y.c; });
      order.forEach(function (o) { turn.appendChild(o.g); });
      var view = currentView();
      VIEWS.forEach(function (v) {
        viewGroups[v.key].classList.toggle("is-active", v === view);
      });
      var widthFront = 40;
      var widthSide = 26;
      var k = Math.abs(Math.cos((a * Math.PI) / 180));
      floor.setAttribute("rx", (widthSide + (widthFront - widthSide) * k).toFixed(1));
      dialText.textContent = view.label;
      Array.prototype.forEach.call(dots.children, function (dot) {
        dot.classList.toggle("is-on", dot.dataset.view === view.key);
      });
    }

    function paintVB() {
      var vb = state.vb;
      board.setAttribute("viewBox", vb.x.toFixed(2) + " " + vb.y.toFixed(2) + " " + vb.w.toFixed(2) + " " + vb.h.toFixed(2));
      var zoomed = isZoomed();
      root.classList.toggle("is-zoomed", zoomed);
      root.classList.toggle("is-trunk", !!state.region && currentView().art === "side" && TRUNK.indexOf(state.region) !== -1);
      board.style.setProperty("--mm-px", (vb.w / stageSize().w).toFixed(4));
      paintLabel();
    }

    function animate(toAngle, toVB, ms, done) {
      if (state.anim) {
        cancelAnimationFrame(state.anim.raf);
        state.anim = null;
      }
      var fromAngle = state.angle;
      var fromVB = { x: state.vb.x, y: state.vb.y, w: state.vb.w, h: state.vb.h };
      if (toAngle == null) toAngle = fromAngle;
      if (!toVB) toVB = fromVB;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var dur = reduce ? 1 : ms || 520;
      var t0 = performance.now();
      var anim = { raf: 0, finish: function () { cancelAnimationFrame(anim.raf); step(t0 + dur); } };
      state.anim = anim;
      function step(now) {
        if (state.anim !== anim) return;
        var t = Math.min(1, (now - t0) / dur);
        var k = ease(t);
        state.angle = fromAngle + (toAngle - fromAngle) * k;
        state.vb = {
          x: fromVB.x + (toVB.x - fromVB.x) * k,
          y: fromVB.y + (toVB.y - fromVB.y) * k,
          w: fromVB.w + (toVB.w - fromVB.w) * k,
          h: fromVB.h + (toVB.h - fromVB.h) * k,
        };
        paintAngle();
        paintVB();
        if (t < 1) anim.raf = requestAnimationFrame(step);
        else {
          state.anim = null;
          state.angle = ((toAngle % 360) + 360) % 360;
          paintAngle();
          if (done) done();
        }
      }
      anim.raf = requestAnimationFrame(step);
    }

    function turnBy(dir) {
      var view = currentView();
      var target = view.angle + dir * 90;
      var delta = norm(target - state.angle);
      if (Math.abs(delta) < 1) delta = dir * 90;
      state.region = null;
      animate(state.angle + delta, fullBox(), 620);
    }

    function turnTo(viewKey, then) {
      var view = VIEWS.filter(function (v) { return v.key === viewKey; })[0];
      var delta = norm(view.angle - state.angle);
      animate(state.angle + delta, Math.abs(delta) > 1 ? fullBox() : null, Math.abs(delta) > 1 ? 620 : 1, then);
    }

    function zoomTo(region, side, ms) {
      var view = currentView();
      var box = regionBox(region, side, view.key);
      if (!box) return;
      state.region = region;
      state.side = side;
      animate(null, box, ms || 480);
    }

    function zoomOut() {
      state.region = null;
      animate(null, fullBox(), 420);
    }

    // ─── Selection and classes ───────────────────────────────────────────────

    function paintClasses() {
      var sel = state.selected;
      instances.forEach(function (inst) {
        var g = inst.g;
        g.classList.toggle("is-sel", inst.id === sel);
        g.classList.toggle("is-group", inst.id !== sel && state.group.indexOf(inst.id) !== -1);
        g.classList.toggle("is-over", state.over.indexOf(inst.id) !== -1);
      });
      root.classList.toggle("is-deep", state.deep);
      root.classList.toggle("is-stiff", state.mode === "stiff");
      layerBtn.setAttribute("aria-pressed", state.deep ? "true" : "false");
      paintLabel();
    }

    function paintLabel() {
      var parts = [];
      if (state.selected) parts.push(info(state.selected).name);
      else if (isZoomed() && state.region) parts.push(REGIONS[state.region] || state.region);
      if (!parts.length) {
        label.textContent = state.mode === "stiff" ? "Tap the spot that feels stiff" : "Tap a body part to zoom in";
        label.classList.add("is-hint");
      } else {
        label.textContent = parts.join(" · ");
        label.classList.remove("is-hint");
      }
    }

    function computeGroup(id) {
      var ids = [id];
      if (state.mode === "stiff") {
        coveredIds(id).forEach(function (d) {
          if (ids.indexOf(d) === -1) ids.push(d);
        });
      }
      return ids;
    }

    function select(id, silent) {
      if (id && !META[id]) return;
      state.selected = id || null;
      state.group = id ? computeGroup(id) : [];
      state.over = id && state.mode === "strengthen" ? takesOverIds(id) : [];
      paintClasses();
      if (!silent && options.onSelect) options.onSelect(id ? { id: id, ids: state.group.slice(), mode: state.mode } : null);
    }

    function setLayer(deep) {
      state.deep = !!deep;
      paintClasses();
    }

    function bestView(m) {
      var cur = currentView().key;
      if (m.views.indexOf(cur) !== -1) return cur;
      var pref = ["front", "back", "right", "left"];
      for (var i = 0; i < pref.length; i++) if (m.views.indexOf(pref[i]) !== -1) return pref[i];
      return cur;
    }

    function show(id) {
      var m = info(id);
      if (!m) return;
      setLayer(m.layer === "deep");
      select(id);
      var viewKey = bestView(m);
      var region = m.region;
      var side = "a";
      var has = instances.some(function (inst) { return inst.view === viewKey && inst.id === id && inst.side === "a"; });
      if (!has) side = null;
      turnTo(viewKey, function () {
        zoomTo(region, side, 480);
      });
    }

    // ─── Input ───────────────────────────────────────────────────────────────

    var pointers = {};
    var gesture = null;

    function local(e) {
      var r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function toBoard(pt) {
      var s = stageSize();
      return { x: state.vb.x + (pt.x / s.w) * state.vb.w, y: state.vb.y + (pt.y / s.h) * state.vb.h };
    }

    function pointerList() {
      return Object.keys(pointers).map(function (k) { return pointers[k]; });
    }

    function startGesture() {
      var list = pointerList();
      if (list.length === 1) {
        gesture = { kind: "one", start: list[0].pos, angle: state.angle, vb: state.vb, moved: false, t: Date.now(), target: list[0].target };
      } else if (list.length === 2) {
        var a = list[0].pos;
        var b = list[1].pos;
        gesture = {
          kind: "pinch",
          dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
          mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          vb: state.vb,
          moved: true,
        };
      }
    }

    stage.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      for (var guard = 0; state.anim && guard < 4; guard++) state.anim.finish();
      pointers[e.pointerId] = { pos: local(e), target: e.target };
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      startGesture();
    });

    stage.addEventListener("pointermove", function (e) {
      if (!pointers[e.pointerId]) {
        if (e.pointerType === "mouse") hover(e);
        return;
      }
      pointers[e.pointerId].pos = local(e);
      if (!gesture) return;
      var s = stageSize();
      if (gesture.kind === "one") {
        var p = pointers[e.pointerId].pos;
        var dx = p.x - gesture.start.x;
        var dy = p.y - gesture.start.y;
        if (!gesture.moved && Math.hypot(dx, dy) < 7) return;
        gesture.moved = true;
        if (isZoomed() || gesture.panning) {
          gesture.panning = true;
          var panY = e.pointerType === "touch" ? 0 : dy;
          state.vb = clampVB({ x: gesture.vb.x - (dx / s.w) * gesture.vb.w, y: gesture.vb.y - (panY / s.h) * gesture.vb.h, w: gesture.vb.w, h: gesture.vb.h });
          paintVB();
        } else {
          gesture.rotating = true;
          state.angle = gesture.angle + (dx / Math.max(160, s.w * 0.55)) * 90;
          paintAngle();
        }
        tip.classList.remove("is-on");
      } else if (gesture.kind === "pinch") {
        var list = pointerList();
        if (list.length < 2) return;
        var a = list[0].pos;
        var b = list[1].pos;
        var dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        var k = gesture.dist / dist;
        var w = gesture.vb.w * k;
        var h = gesture.vb.h * k;
        var fx = gesture.mid.x / s.w;
        var fy = gesture.mid.y / s.h;
        var bx = gesture.vb.x + fx * gesture.vb.w;
        var by = gesture.vb.y + fy * gesture.vb.h;
        state.vb = clampVB({ x: bx - (mid.x / s.w) * w, y: by - (mid.y / s.h) * h, w: w, h: h });
        state.region = state.region || "free";
        paintVB();
      }
    });

    function endPointer(e) {
      if (!pointers[e.pointerId]) return;
      delete pointers[e.pointerId];
      var g = gesture;
      var left = pointerList().length;
      if (left > 0) {
        startGesture();
        if (gesture) gesture.moved = true;
        return;
      }
      gesture = null;
      if (!g) return;
      if (g.rotating) {
        var view = currentView();
        animate(state.angle + norm(view.angle - state.angle), null, 320);
        return;
      }
      if (g.kind === "pinch" || g.moved) {
        if (!isZoomed()) {
          state.region = null;
          animate(null, fullBox(), 260);
        }
        return;
      }
      if (e.type === "pointercancel") return;
      tap(g.target);
    }

    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);
    stage.addEventListener("pointerleave", function () {
      clearHover();
    });

    function instFrom(target) {
      var node = target && target.closest ? target.closest("[data-id]") : null;
      if (!node) return null;
      var view = currentView().key;
      for (var i = 0; i < instances.length; i++) {
        var inst = instances[i];
        if (inst.view === view && (inst.g === node || inst.hit === node)) return inst;
      }
      return null;
    }

    function tap(target) {
      var inst = instFrom(target);
      if (!inst) {
        if (!isZoomed() && state.selected) select(null);
        return;
      }
      if (!isZoomed()) {
        clearHover();
        zoomTo(inst.region, inst.side);
        return;
      }
      select(inst.id);
    }

    var hot = null;

    function clearHover() {
      if (hot) {
        hot.forEach(function (g) { g.classList.remove("is-hot"); });
        hot = null;
      }
      tip.classList.remove("is-on");
    }

    function hover(e) {
      var inst = instFrom(e.target);
      clearHover();
      if (!inst) return;
      var view = currentView().key;
      if (!isZoomed()) {
        hot = instances
          .filter(function (o) { return o.view === view && o.region === inst.region && o.side === inst.side && o.g.closest(state.deep ? ".mm-deep" : ".mm-surface"); })
          .map(function (o) { return o.g; });
        tip.textContent = REGIONS[inst.region];
      } else {
        hot = instances.filter(function (o) { return o.view === view && o.id === inst.id; }).map(function (o) { return o.g; });
        tip.textContent = info(inst.id).name;
      }
      hot.forEach(function (g) { g.classList.add("is-hot"); });
      var p = local(e);
      tip.style.transform = "translate(" + Math.round(p.x + 14) + "px," + Math.round(p.y + 12) + "px)";
      tip.classList.add("is-on");
    }

    stage.addEventListener(
      "wheel",
      function (e) {
        e.preventDefault();
        var s = stageSize();
        var p = local(e);
        var k = Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0025));
        var pt = toBoard(p);
        var w = state.vb.w * k;
        var h = state.vb.h * k;
        state.vb = clampVB({ x: pt.x - (p.x / s.w) * w, y: pt.y - (p.y / s.h) * h, w: w, h: h });
        if (isZoomed()) state.region = state.region || "free";
        else state.region = null;
        paintVB();
      },
      { passive: false }
    );

    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        turnBy(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        turnBy(1);
      } else if (e.key === "Escape" && isZoomed()) {
        zoomOut();
      }
    });

    prev.addEventListener("click", function () { turnBy(-1); });
    next.addEventListener("click", function () { turnBy(1); });
    back.addEventListener("click", zoomOut);
    layerBtn.addEventListener("click", function () {
      setLayer(!state.deep);
    });

    var lastSize = "";
    function onResize() {
      var s = stageSize();
      var key = s.w + "x" + s.h;
      if (key === lastSize) return;
      lastSize = key;
      if (state.region && state.region !== "free" && isZoomed()) {
        var box = regionBox(state.region, state.side, currentView().key);
        state.vb = box || fullBox();
      } else {
        state.vb = fullBox();
      }
      paintVB();
    }

    if (window.ResizeObserver) new ResizeObserver(onResize).observe(stage);
    window.addEventListener("resize", onResize);

    paintAngle();
    onResize();
    paintClasses();

    return {
      show: show,
      select: function (id) { select(id, true); },
      clear: function () { select(null, true); },
      setMode: function (mode) {
        state.mode = mode === "stiff" ? "stiff" : "strengthen";
        if (state.selected) select(state.selected);
        else paintClasses();
      },
      setLayer: setLayer,
      turn: turnBy,
      zoomOut: zoomOut,
      info: info,
    };
  }

  function list() {
    return Object.keys(META).map(info);
  }

  window.MuscleMap = { mount: mount, info: info, list: list, regions: REGIONS };
})();
