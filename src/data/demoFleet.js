// Three separate Hyderabad airport road circuits (OpenStreetMap / OSRM geometry).
// Vehicle 2 — Terminal parking roads (west loop) · Terminal Loop A
// Vehicle 3 — Departure / approach corridor (middle loop) · Cargo & Apron
// Vehicle 5 — Outer service / access roads (east loop) · Waste Yard Circuit
// Larger Terminal Loop A on real airport roads, kept west of the cargo corridor.
const terminalParking = [
  [17.240594, 78.425745],
  [17.241062, 78.425872],
  [17.241099, 78.425919],
  [17.241553, 78.426133],
  [17.241623, 78.425937],
  [17.241661, 78.425896],
  [17.241731, 78.425852],
  [17.242469, 78.425892],
  [17.243431, 78.425894],
  [17.243746, 78.425895],
  [17.243853, 78.425901],
  [17.243866, 78.427160],
  [17.243892, 78.428838],
  [17.243904, 78.429825],
  [17.243892, 78.428838],
  [17.243866, 78.427160],
  [17.243853, 78.425901],
  [17.243746, 78.425895],
  [17.243431, 78.425894],
  [17.242469, 78.425892],
  [17.241731, 78.425852],
  [17.241661, 78.425896],
  [17.241623, 78.425937],
  [17.241587, 78.426008],
  [17.241573, 78.426077],
  [17.241553, 78.426133],
  [17.241550, 78.426298],
  [17.241553, 78.426575],
  [17.241562, 78.427137],
  [17.241569, 78.427655],
  [17.241570, 78.427732],
  [17.241573, 78.427954],
  [17.241581, 78.428272],
  [17.241652, 78.430683],
  [17.241596, 78.430709],
  [17.241113, 78.430935],
  [17.241036, 78.431013],
  [17.240977, 78.431152],
  [17.240915, 78.431340],
  [17.240924, 78.432083],
  [17.240971, 78.432219],
  [17.241083, 78.432340],
  [17.241148, 78.432428],
  [17.241197, 78.432530],
  [17.241206, 78.432624],
  [17.241192, 78.432739],
  [17.241123, 78.432845],
  [17.241046, 78.432900],
  [17.240938, 78.432935],
  [17.240846, 78.432946],
  [17.240738, 78.432923],
  [17.240692, 78.432907],
  [17.240614, 78.432832],
  [17.240577, 78.432786],
  [17.240498, 78.432735],
  [17.240403, 78.432668],
  [17.240329, 78.432646],
  [17.240237, 78.432638],
  [17.240155, 78.432633],
  [17.239829, 78.432638],
  [17.239680, 78.432639],
  [17.239436, 78.432583],
  [17.239297, 78.432553],
  [17.239095, 78.432526],
  [17.239078, 78.431114],
  [17.239074, 78.430735],
  [17.239073, 78.430563],
  [17.239072, 78.430489],
  [17.239067, 78.430169],
  [17.239066, 78.430061],
  [17.239060, 78.429287],
  [17.239026, 78.429286],
  [17.238598, 78.429295],
  [17.239056, 78.428844],
  [17.239053, 78.428396],
  [17.239047, 78.427665],
  [17.239047, 78.427613],
  [17.239042, 78.427009],
  [17.239038, 78.426511],
  [17.239042, 78.426394],
  [17.239046, 78.426284],
  [17.239054, 78.426217],
  [17.239072, 78.426066],
  [17.239508, 78.426041],
  [17.239995, 78.426039],
  [17.240156, 78.426037],
  [17.240214, 78.426035],
  [17.240282, 78.426011],
  [17.240329, 78.425982],
  [17.240377, 78.425939],
  [17.240547, 78.425783],
  [17.240594, 78.425745],
];

// Larger Cargo & Apron circuit: north spine, departure road, and south cargo road.
// Turns back before the yard roundabout and stays east of Terminal Loop A.
const departureCorridor = [
  [17.241074, 78.435110],
  [17.241434, 78.435094],
  [17.241763, 78.435087],
  [17.242255, 78.435086],
  [17.242935, 78.435086],
  [17.243935, 78.435094],
  [17.242935, 78.435086],
  [17.242255, 78.435086],
  [17.241763, 78.435087],
  [17.241434, 78.435094],
  [17.241074, 78.435110],
  [17.240945, 78.435229],
  [17.240955, 78.436672],
  [17.240957, 78.437078],
  [17.240964, 78.438210],
  [17.240993, 78.440064],
  [17.241002, 78.440382],
  [17.241043, 78.441666],
  [17.241051, 78.442452],
  [17.241054, 78.442778],
  [17.241058, 78.443238],
  [17.241059, 78.443359],
  [17.241026, 78.444420],
  [17.240990, 78.444964],
  [17.240934, 78.445505],
  [17.240819, 78.445490],
  [17.240875, 78.444953],
  [17.240911, 78.444414],
  [17.240944, 78.443358],
  [17.240942, 78.443127],
  [17.240870, 78.443052],
  [17.240815, 78.443005],
  [17.240755, 78.442978],
  [17.240698, 78.442955],
  [17.240638, 78.442947],
  [17.239803, 78.442956],
  [17.239200, 78.442962],
  [17.238129, 78.442974],
  [17.238053, 78.442992],
  [17.237987, 78.443024],
  [17.237930, 78.443063],
  [17.237886, 78.443121],
  [17.237849, 78.443222],
  [17.237834, 78.443311],
  [17.237860, 78.445056],
  [17.237864, 78.445308],
  [17.237742, 78.445309],
  [17.237731, 78.443093],
  [17.237764, 78.442995],
  [17.237800, 78.442947],
  [17.237859, 78.442911],
  [17.237919, 78.442881],
  [17.238018, 78.442856],
  [17.238885, 78.442847],
  [17.239800, 78.442838],
  [17.240617, 78.442830],
  [17.240685, 78.442814],
  [17.240757, 78.442785],
  [17.240820, 78.442739],
  [17.240937, 78.442613],
  [17.240928, 78.441668],
  [17.240891, 78.440423],
  [17.240886, 78.440066],
  [17.240866, 78.438960],
  [17.240853, 78.438211],
  [17.240849, 78.437077],
  [17.240846, 78.435117],
  [17.241074, 78.435110],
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

const routeColors = {
  teal: { satellite: '#5eead4', street: '#0f766e' },
  blue: { satellite: '#38bdf8', street: '#1d4ed8' },
  violet: { satellite: '#d8b4fe', street: '#7e22ce' },
};

function route(name, roadType, tone, positions, animationSpeed, offset, reportedSpeed, addresses, collectionRoute, pauseCount = 0) {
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
  const pauseDistances = pauseCount > 0
    ? Array.from({ length: pauseCount }, (_, index) => ((index + 0.5) / pauseCount) * length)
    : [];
  const motion = [];
  if (pauseDistances.length && length) {
    let cursor = 0;
    pauseDistances.forEach((distance, index) => {
      const target = Math.min(length, distance);
      if (target > cursor) {
        motion.push({
          kind: 'move',
          from: cursor,
          to: target,
          ms: ((target - cursor) / animationSpeed) * 1000,
        });
      }
      motion.push({ kind: 'hold', distance: target, ms: 1000 + (index % 3) * 1000 });
      cursor = target;
    });
    if (cursor < length) {
      motion.push({
        kind: 'move',
        from: cursor,
        to: length,
        ms: ((length - cursor) / animationSpeed) * 1000,
      });
    }
  }
  const cycleMs = motion.reduce((sum, segment) => sum + segment.ms, 0);

  function clockForDistance(distance) {
    let remaining = ((distance % length) + length) % length;
    let time = 0;
    for (const segment of motion) {
      if (segment.kind === 'move') {
        const span = segment.to - segment.from;
        if (remaining <= span + 0.01) return time + (span ? (remaining / span) * segment.ms : 0);
        remaining -= span;
        time += segment.ms;
      } else if (remaining <= 0.5) {
        return time;
      } else {
        time += segment.ms;
      }
    }
    return time;
  }

  function positionFromClock(elapsedMs) {
    let time = ((elapsedMs % cycleMs) + cycleMs) % cycleMs;
    for (const segment of motion) {
      if (time <= segment.ms) {
        if (segment.kind === 'hold') return pointAtDistance(segment.distance);
        const fraction = segment.ms ? time / segment.ms : 0;
        return pointAtDistance(segment.from + fraction * (segment.to - segment.from));
      }
      time -= segment.ms;
    }
    return positions[0];
  }

  function positionAt(elapsedMs) {
    if (motion.length) return positionFromClock(clockForDistance(offset) + elapsedMs);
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

  function pointAtDistance(distance) {
    if (!length) return positions[0];
    const clamped = Math.min(length, Math.max(0, distance));
    const end = distances.findIndex((value) => value >= clamped - 1e-6);
    const index = end <= 0 ? 1 : end;
    const span = distances[index] - distances[index - 1];
    const fraction = span === 0 ? 0 : (clamped - distances[index - 1]) / span;
    return positions[index - 1].map(
      (value, dimension) => value + fraction * (positions[index][dimension] - value)
    );
  }

  function pointAlong(fraction) {
    const clamped = Math.min(1, Math.max(0, fraction));
    return pointAtDistance(clamped * length);
  }

  function samplePositions(count) {
    const samples = [];
    for (let i = 0; i < count; i++) {
      samples.push({
        position: pointAtDistance((i / Math.max(1, count - 1)) * length),
        address: addresses[i % addresses.length],
      });
    }
    return samples;
  }

  return {
    name,
    roadType,
    tone,
    colors: routeColors[tone],
    collectionRoute,
    positions,
    positionAt,
    positionNow,
    elapsedNow,
    pointAlong,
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
    ['T2 Parking Approach', 'Terminal 1 Approach', 'T2 Parking Loop', 'Staff Canteen Road', 'Terminal Exit'],
    'Terminal Loop A',
    6,
  )],
  [3, route(
    'Departure corridor',
    'Departure / approach corridor',
    'blue',
    departureCorridor,
    58,
    900,
    32,
    ['RGIA Departure Rd', 'RGIA Approach Rd', 'Cargo Gate Link', 'Departure Spine', 'Cargo Return'],
    'Cargo & Apron',
    5,
  )],
  [5, route(
    'Outer service road',
    'Outer service & access roads',
    'violet',
    outerService,
    52,
    400,
    26,
    ['Outer Access Rd', 'Service Perimeter', 'Cargo East Gate', 'Scrap Yard Link', 'Airport Ring Road'],
    'Waste Yard Circuit',
  )],
]);

export function binsOnDemoRoute(route, stops, bins) {
  if (!route?.pointAlong || !stops?.length || !bins?.length) return [];
  const byId = new Map(bins.map((bin) => [Number(bin.id), bin]));
  return stops.flatMap((stop, index) => {
    const bin = byId.get(Number(stop.bin_id));
    if (!bin) return [];
    return [{
      id: bin.id,
      position: route.pointAlong((index + 0.5) / stops.length),
      title: stop.bin_location || bin.location || 'Bin',
      subtitle: stop.area || '',
      status: bin.sensor_status || 'Offline',
      href: `/bins/${bin.id}/report?bin_no=${encodeURIComponent(bin.bin_no)}`,
    }];
  });
}

export function getDemoFleetRoute(vehicleId) {
  return routesByVehicle.get(Number(vehicleId));
}

export function getDemoRouteSamples(vehicleId, count = 10) {
  return getDemoFleetRoute(vehicleId)?.samplePositions(count) ?? [];
}
