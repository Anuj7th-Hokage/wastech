// Three distinct Hyderabad airport road circuits (OpenStreetMap / OSRM geometry).
// Vehicle 2 — Terminal parking roads (west loop)
// Vehicle 3 — Departure / approach corridor (east–west spine)
// Vehicle 5 — Outer service / access roads (far-east loop)
const terminalParking = [
  [17.242117, 78.430201], [17.242073, 78.430393], [17.241962, 78.430523],
  [17.241113, 78.430935], [17.241036, 78.431013], [17.240915, 78.43134],
  [17.240924, 78.432083], [17.240971, 78.432219], [17.241197, 78.43253],
  [17.241192, 78.432739], [17.241046, 78.4329], [17.240846, 78.432946],
  [17.240692, 78.432907], [17.240577, 78.432786], [17.24054, 78.432666],
  [17.240579, 78.432446], [17.240749, 78.432241], [17.240821, 78.431993],
  [17.240725, 78.426611], [17.2407, 78.426484], [17.240622, 78.426343],
  [17.240476, 78.426189], [17.240445, 78.426084], [17.240482, 78.42587],
  [17.240594, 78.425745], [17.240698, 78.425699], [17.24092, 78.425728],
  [17.241099, 78.425919], [17.241385, 78.426001], [17.241494, 78.425993],
  [17.241581, 78.425855], [17.241731, 78.425852], [17.241623, 78.425937],
  [17.241553, 78.426133], [17.241581, 78.428272], [17.241705, 78.428403],
  [17.241984, 78.428556], [17.242091, 78.42869], [17.24212, 78.428795],
  [17.242117, 78.430201],
];

const departureCorridor = [
  [17.240982, 78.43502], [17.241074, 78.43511], [17.240945, 78.435229],
  [17.240964, 78.43821], [17.241054, 78.442778], [17.241026, 78.44442],
  [17.240934, 78.445505], [17.240598, 78.447683], [17.240615, 78.447793],
  [17.240757, 78.448044], [17.240803, 78.448218], [17.240791, 78.448308],
  [17.240709, 78.44845], [17.240586, 78.448528], [17.240488, 78.448544],
  [17.240389, 78.448527], [17.240241, 78.448416], [17.240176, 78.448237],
  [17.240185, 78.448133], [17.240225, 78.448038], [17.240417, 78.44782],
  [17.24048, 78.447682], [17.240819, 78.44549], [17.240911, 78.444414],
  [17.240944, 78.443358], [17.240801, 78.433154], [17.240692, 78.432907],
  [17.240577, 78.432786], [17.24054, 78.432666], [17.240579, 78.432446],
  [17.240673, 78.432342], [17.240815, 78.432283], [17.241083, 78.43234],
  [17.241197, 78.43253], [17.241206, 78.432624], [17.241192, 78.432739],
  [17.241123, 78.432845], [17.240954, 78.432986], [17.240917, 78.433166],
  [17.240942, 78.434981], [17.240982, 78.43502],
];

const outerService = [
  [17.240277, 78.447978], [17.240406, 78.447898], [17.240554, 78.447894],
  [17.240687, 78.44796], [17.240792, 78.448128], [17.240791, 78.448308],
  [17.240709, 78.44845], [17.240586, 78.448528], [17.240472, 78.44875],
  [17.240385, 78.449115], [17.240357, 78.450153], [17.240418, 78.451268],
  [17.24048, 78.451788], [17.240768, 78.453065], [17.241067, 78.454004],
  [17.241344, 78.454733], [17.24158, 78.455233], [17.242054, 78.456069],
  [17.24286, 78.457219], [17.243311, 78.45775], [17.244654, 78.459136],
  [17.2452, 78.459757], [17.245106, 78.459828], [17.244868, 78.459876],
  [17.243952, 78.459898], [17.240114, 78.459941], [17.2399, 78.459977],
  [17.239797, 78.460121], [17.239632, 78.46017], [17.239199, 78.459946],
  [17.237411, 78.459958], [17.23728, 78.45989], [17.237227, 78.459815],
  [17.237193, 78.459695], [17.237101, 78.45292], [17.237103, 78.451321],
  [17.237148, 78.451108], [17.237223, 78.451297], [17.237221, 78.452542],
  [17.237378, 78.452698], [17.237529, 78.452799], [17.239507, 78.45278],
  [17.239586, 78.452866], [17.239681, 78.459112], [17.239744, 78.459628],
  [17.239996, 78.45982], [17.240078, 78.459839], [17.244814, 78.459766],
  [17.245018, 78.45973], [17.243317, 78.457903], [17.242477, 78.456922],
  [17.24188, 78.455963], [17.241293, 78.45484], [17.241107, 78.454411],
  [17.240901, 78.453877], [17.240668, 78.453118], [17.240534, 78.452547],
  [17.240343, 78.451308], [17.240255, 78.45016], [17.240259, 78.449608],
  [17.240326, 78.448662], [17.240301, 78.448478], [17.240198, 78.448339],
  [17.240176, 78.448237], [17.240185, 78.448133], [17.240277, 78.447978],
];

const simulationStartedAt = typeof performance === 'undefined' ? 0 : performance.now();

function route(name, roadType, tone, positions, animationSpeed, offset, reportedSpeed, addresses) {
  const metresPerDegree = 111_195;
  const toRadians = Math.PI / 180;
  const distances = [0];
  for (let i = 1; i < positions.length; i++) {
    const [lat, lng] = positions[i];
    const [previousLat, previousLng] = positions[i - 1];
    const longitudeScale = Math.cos(((lat + previousLat) / 2) * toRadians);
    const segmentLength = Math.hypot(lat - previousLat, (lng - previousLng) * longitudeScale) * metresPerDegree;
    distances.push(distances[i - 1] + segmentLength);
  }
  const length = distances.at(-1);

  function positionAt(elapsedMs) {
    const distance = (offset + (elapsedMs * animationSpeed) / 1000) % length;
    const end = distances.findIndex((value) => value > distance);
    const fraction = (distance - distances[end - 1]) / (distances[end] - distances[end - 1]);
    return positions[end - 1].map((value, dimension) => value + fraction * (positions[end][dimension] - value));
  }

  function elapsedNow() {
    return typeof performance === 'undefined' ? 0 : performance.now() - simulationStartedAt;
  }

  function positionNow() {
    return positionAt(elapsedNow());
  }

  function samplePositions(count) {
    const samples = [];
    for (let i = 0; i < count; i++) {
      const distance = (i / Math.max(1, count - 1)) * length;
      const end = distances.findIndex((value) => value >= distance);
      const index = end <= 0 ? 1 : end;
      const fraction = distances[index] === distances[index - 1]
        ? 0
        : (distance - distances[index - 1]) / (distances[index] - distances[index - 1]);
      const position = positions[index - 1].map(
        (value, dimension) => value + fraction * (positions[index][dimension] - value)
      );
      samples.push({
        position,
        address: addresses[i % addresses.length],
      });
    }
    return samples;
  }

  return {
    name,
    roadType,
    tone,
    positions,
    positionAt,
    positionNow,
    elapsedNow,
    reportedSpeed,
    addresses,
    samplePositions,
    lengthMetres: length,
  };
}

const routesByVehicle = new Map([
  [2, route(
    'Terminal parking loop',
    'Parking & terminal roads',
    'teal',
    terminalParking,
    48,
    120,
    22,
    ['T2 Parking Approach', 'Terminal 1 Approach', 'T2 Parking Loop', 'Staff Canteen Road', 'Terminal Exit']
  )],
  [3, route(
    'Departure corridor',
    'Departure / approach corridor',
    'blue',
    departureCorridor,
    58,
    900,
    32,
    ['RGIA Departure Rd', 'RGIA Approach Rd', 'T1 Approach', 'Cargo Gate Link', 'Departure Spine']
  )],
  [5, route(
    'Outer service road',
    'Outer service & access roads',
    'violet',
    outerService,
    52,
    400,
    26,
    ['Outer Access Rd', 'Service Perimeter', 'Cargo East Gate', 'Scrap Yard Link', 'Airport Ring Road']
  )],
]);

export function getDemoFleetRoute(vehicleId) {
  return routesByVehicle.get(Number(vehicleId));
}

export function getDemoRouteSamples(vehicleId, count = 10) {
  return getDemoFleetRoute(vehicleId)?.samplePositions(count) ?? [];
}
