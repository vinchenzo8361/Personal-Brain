/**
 * Additional realistic sample subtopics, concepts, notes, ideas, questions,
 * sources, and cross-topic links merged into the v2 neuron-morphology brain.
 *
 * Kept in a separate file so both content files stay clean and readable.
 */

export const EXTRA_SUBTOPICS_BY_TOPIC = {
  'node-trees': [
    {
      id: 'node-trees-forestry',
      title: 'Forestry & Stewardship',
      content:
        'Balancing sustainable timber harvesting, wildfire resilience, watershed protection, and long-term forest renewal.',
      children: [
        ['selective-harvest', 'concept', 'Selective harvesting', 'Removing individual mature trees preserves continuous canopy shade, root anchorage, and understory habitat compared with large clearcuts.'],
        ['forest-management', 'note', 'Mixed-age stand resilience', 'Forests containing varied ages and native species recover far faster from windstorms, pests, and prolonged drought.'],
        ['invasive-pests', 'note', 'Beetle & blight pressures', 'Warmer winters let wood-boring beetles and fungal pathogens expand northward into previously protected forests.'],
        ['agroforestry', 'idea', 'Alley cropping with trees', 'Planting nut or fruit rows alongside crops reduces wind erosion, shades soil, and diversifies farm income.'],
        ['q-timber-balance', 'question', 'How fast can managed forests regrow?', 'Compare carbon payback periods of fast-growing plantations against long-rotation multi-species stands.'],
      ],
    },
    {
      id: 'node-trees-physiology',
      title: 'Water Transport & Wood Anatomy',
      content:
        'Internal vascular plumbing carrying water skyward through xylem and distributing sugars downward through phloem.',
      children: [
        ['xylem-phloem', 'concept', 'Xylem & phloem vessels', 'Xylem conducts water and dissolved minerals upward under tension, while phloem moves sugars from leaves to roots and buds.'],
        ['capillary-tension', 'note', 'Cohesion-tension pull', 'Microscopic water columns hold together inside wood fibers, allowing tall conifers to lift water over 100 meters passively.'],
        ['dormancy', 'note', 'Winter frost hardening', 'Deciduous and boreal trees shift cell sugars and seal leaf scars each autumn to prevent internal ice damage.'],
      ],
    },
  ],

  'node-environment': [
    {
      id: 'node-env-sustainability',
      title: 'Sustainability & Land Use',
      content:
        'Managing cities, agriculture, and industry so ecosystems maintain clean water, healthy soil, and biodiversity over generations.',
      children: [
        ['regenerative-ag', 'concept', 'Regenerative agriculture', 'Cover cropping, reduced tillage, and compost restore soil organic carbon and improve water retention between rains.'],
        ['urban-sprawl', 'concept', 'Sprawl vs. compact growth', 'Expanding low-density suburbs consumes farmland and forest while multiplying road maintenance and vehicle mileage.'],
        ['coastal-marshes', 'note', 'Blue carbon ecosystems', 'Seagrass beds, mangroves, and salt marshes lock away carbon inside oxygen-poor coastal sediments rapidly.'],
        ['dark-skies', 'idea', 'Dark-sky street lighting', 'Shielded warm LED streetlamps protect nocturnal wildlife migration and sleep health while wasting less energy skyward.'],
      ],
    },
    {
      id: 'node-env-water-quality',
      title: 'Watershed Health',
      content:
        'Keeping rivers, aquifers, and coastal bays clean through riparian buffers, runoff management, and nutrient balance.',
      children: [
        ['riparian-buffers', 'concept', 'Riparian tree buffers', 'Strips of native shrubs and trees along creek banks filter agricultural fertilizer and shade cold-water fish habitats.'],
        ['algal-blooms', 'note', 'Eutrophication risks', 'Excess phosphorus and nitrogen trigger rapid summer algae growth that depletes dissolved oxygen as blooms decay.'],
        ['q-pfass-filters', 'question', 'Which treatments best remove persistent chemicals?', 'Compare activated carbon, ion exchange, and reverse osmosis costs for municipal drinking water plants.'],
      ],
    },
  ],

  'node-science': [
    {
      id: 'node-sci-ecology-systems',
      title: 'Systems Science & Complexity',
      content:
        'Understanding how feedback loops, tipping points, networks, and emergent patterns behave across interconnected systems.',
      children: [
        ['network-theory', 'concept', 'Hub & bridge networks', 'Small-world networks combine dense local clusters with occasional long-range bridges that spread insight rapidly.'],
        ['tipping-points', 'concept', 'Nonlinear tipping points', 'Complex systems often resist gradual stress until a threshold triggers a swift shift into a new state.'],
        ['resilience-slack', 'note', 'Redundancy & resilience', 'Over-optimized systems with zero spare capacity break catastrophically when a single storm or outage hits.'],
        ['q-emergence', 'question', 'How do simple rules yield complex cells?', 'Study self-organization patterns shared by branching river deltas, blood vessels, and neural dendrites.'],
      ],
    },
    {
      id: 'node-sci-optics-waves',
      title: 'Radiation, Optics & Sensing',
      content:
        'How electromagnetic wavelengths interact with glass, atmosphere, solar silicon, and optical fiber.',
      children: [
        ['infrared-forcing', 'note', 'Infrared heat absorption', 'CO₂ and methane absorb specific outgoing infrared bands, slowing radiative cooling back toward space.'],
        ['fiber-optics', 'concept', 'Total internal reflection', 'Laser pulses travel tens of kilometers down hair-thin glass fibers with tiny signal loss for high-speed data links.'],
        ['spectral-signatures', 'note', 'Plant stress reflectance', 'Stressed forests reflect subtly different near-infrared light days before leaves visibly turn brown to the human eye.'],
      ],
    },
  ],

  'node-technology': [
    {
      id: 'node-tech-pkm',
      title: 'Knowledge Tools & Interfaces',
      content:
        'Visual thinking environments, calm computing, accessibility, and browser rendering performance for personal tools.',
      children: [
        ['canvas-lod', 'concept', 'Progressive zoom detail', 'Hiding dense labels when zoomed out keeps sprawling graphs readable while letting users inspect details up close.'],
        ['data-portability', 'note', 'Open backup formats', 'Plain JSON, Markdown, and standalone HTML exports ensure personal notes remain readable decades from now.'],
        ['human-in-loop', 'idea', 'Human-verified suggestions', 'Treat algorithmic matches as gentle prompts for inspection—never silently altering a user knowledge base.'],
        ['src-mdn', 'source', 'MDN Web Docs — Storage & Canvas', 'Sample reference entry for browser IndexedDB, Canvas 2D, and accessibility specifications.', {
          url: 'https://developer.mozilla.org/',
          creator: 'Mozilla Contributors',
          publicationInfo: 'Technical Documentation',
          sourceKind: 'website',
          personalNotes: 'Primary offline-safe reference for browser APIs.',
        }],
      ],
    },
    {
      id: 'node-tech-compute',
      title: 'Grid Computing & Hardware',
      content:
        'Low-power chips, open hardware sensors, and edge computing reducing unnecessary data transfer.',
      children: [
        ['edge-processing', 'note', 'On-device edge compute', 'Processing sensor streams locally cuts wireless bandwidth and keeps sensitive recordings private on-site.'],
        ['heat-reuse', 'idea', 'Data center district heat', 'Capture steady server exhaust warmth to heat nearby apartments, pools, or greenhouses during winter.'],
        ['power-electronics', 'concept', 'SiC & GaN inverters', 'Wide-bandgap semiconductors convert high-voltage solar and EV power with less heat wasted inside smaller enclosures.'],
      ],
    },
  ],

  'node-energy': [
    {
      id: 'node-energy-nuclear-thermal',
      title: 'Firm Low-Carbon Power',
      content:
        'Weather-independent generation options complementing variable wind and solar across winter peaks and industrial heat.',
      children: [
        ['nuclear-baseload', 'note', 'Nuclear baseload capacity', 'Fission reactors run continuously for months between refueling outages with tiny physical land footprints.'],
        ['enhanced-geo', 'concept', 'Deep enhanced geothermal', 'Modern precision drilling taps hot dry rock kilometers underground to generate steady round-the-clock power.'],
        ['thermal-storage', 'concept', 'Sand & brick heat batteries', 'Storing cheap surplus electricity as high-temperature heat in refractory bricks supplies steady industrial steam.'],
        ['q-industrial-heat', 'question', 'How do we decarbonize high-heat factories?', 'Evaluate electric arc furnaces, thermal batteries, and direct solar/geothermal process heat below 300 °C.'],
      ],
    },
    {
      id: 'node-energy-distribution',
      title: 'Local Microgrids & Resilience',
      content:
        'Smart neighborhood feeders, bidirectional EV power, and storm-hardened underground cabling.',
      children: [
        ['v2g', 'concept', 'Vehicle-to-grid (V2G)', 'Parked EVs with bidirectional chargers can stabilize short evening grid peaks or back up home circuits during outages.'],
        ['community-solar', 'note', 'Shared rooftop & lot solar', 'Shading surface parking lots with solar canopies generates clean local power while cooling parked cars and asphalt.'],
        ['underground-lines', 'note', 'Buried urban feeders', 'Underground cables resist ice storms and wind-thrown tree limbs far better than exposed wooden poles.'],
      ],
    },
  ],

  'node-transportation': [
    {
      id: 'node-trans-public',
      title: 'Public Transportation',
      content:
        'Shared, scheduled transit systems—buses, trams, subways, and regional trains—forming the efficient backbone of urban access.',
      children: [
        ['brt-lanes', 'concept', 'Bus rapid transit (BRT)', 'Dedicated curb or median lanes, level boarding, and off-board fare payment give buses near-rail reliability quickly.'],
        ['frequency-freedom', 'concept', 'Turn-up-and-go frequency', 'When transit runs every 5–10 minutes without complex timetables, ridership rises dramatically across all hours.'],
        ['fare-integration', 'note', 'Unified regional fare capping', 'Tap-to-pay cards spanning buses, ferries, and commuter trains eliminate transfer penalties between agencies.'],
        ['accessibility-transit', 'note', 'Step-free boarding design', 'Level platforms, clear audio announcements, and reliable elevators make public transit dignified for everyone.'],
      ],
    },
    {
      id: 'node-trans-freight',
      title: 'Freight Transportation',
      content:
        'Moving raw materials, food, and manufactured goods by rail, coastal ship, barge, and truck with lower energy and wear.',
      children: [
        ['rail-freight', 'concept', 'Freight rail efficiency', 'Long steel-on-steel freight trains move a ton of cargo roughly 3–4x further per unit of energy than heavy highway trucks.'],
        ['electric-trucks', 'note', 'Regional electric semis', 'Short-haul port drayage and warehouse shuttles are strong early fits for overnight depot battery charging.'],
        ['inland-barges', 'note', 'River & Great Lakes shipping', 'Bulk grain, aggregate, and ore glide cheaply along wide inland waterways with minimal road congestion.'],
        ['q-last-mile', 'question', 'How to shrink urban delivery vans?', 'Compare neighborhood locker hubs, overnight quiet electric trucks, and cargo-bike micro-depots.'],
      ],
    },
    {
      id: 'node-trans-roads',
      title: 'Road Infrastructure & Mobility',
      content:
        'Street geometry, pavement upkeep, safety engineering, and managing induced congestion across urban networks.',
      children: [
        ['induced-demand', 'concept', 'Induced traffic demand', 'Widening congested highways frequently attracts extra peak-hour trips until lanes fill again within several years.'],
        ['roundabouts', 'note', 'Modern roundabouts', 'Slower curved entries eliminate severe right-angle T-bone collisions while keeping off-peak traffic flowing without signals.'],
        ['tod-mobility', 'concept', 'Transit-oriented development', 'Placing medium-density housing, shops, and parks directly beside frequent rail stations cuts household driving sharply.'],
        ['src-itdp', 'source', 'Urban Mobility & TOD Guide', 'Sample reference placeholder covering bus rapid transit, walkability, and station-area planning.', {
          url: 'https://www.itdp.org/',
          creator: 'ITDP (Sample Entry)',
          publicationInfo: 'Planning Reference',
          sourceKind: 'report',
          personalNotes: 'Reference for station catchment metrics and street design.',
        }],
      ],
    },
    {
      id: 'node-trans-networks',
      title: 'Rail Networks & Operations',
      content:
        'Signaling, scheduling, corridor geometry, and freight-passenger sharing across regional and national rail maps.',
      children: [
        ['signal-blocks', 'note', 'Digital moving-block signals', 'Computer-supervised train spacing lets busy rail lines safely squeeze more trains per hour without laying new track.'],
        ['dedicated-tracks', 'note', 'Separating passenger & freight', 'Heavy slow freight trains delay fast passenger services; dedicated alignments boost on-time reliability immediately.'],
        ['regional-rail', 'concept', 'Clockface regional timetables', 'Trains departing every hour on the exact same minute simplify transfers between connecting towns and airports.'],
        ['idea-through-running', 'idea', 'Through-running city stations', 'Converting stub-end terminal stations to pass-through hubs turns commuter lines into cross-city express metros.'],
      ],
    },
  ],

  'node-infrastructure': [
    {
      id: 'node-infra-housing',
      title: 'Buildings & Civic Spaces',
      content:
        'Libraries, schools, mixed-use neighborhoods, and durable civic buildings designed for adaptability and low operating energy.',
      children: [
        ['missing-middle', 'concept', 'Gentle medium density', 'Duplexes, rowhouses, and low-rise courtyard apartments support walkable main streets and reliable transit ridership.'],
        ['adaptive-reuse', 'note', 'Adaptive building reuse', 'Converting sturdy old warehouses and offices saves massive embodied carbon compared with demolishing and rebuilding.'],
        ['civic-libraries', 'note', 'Third places & resilience hubs', 'Public libraries double as cool refuges during summer heat waves, quiet study spaces, and community anchors.'],
      ],
    },
    {
      id: 'node-infra-digital',
      title: 'Digital & Telecom Networks',
      content:
        'Subsea cables, municipal fiber, emergency communications, and resilient power backup for modern connectivity.',
      children: [
        ['subsea-cables', 'note', 'Undersea fiber backbones', 'Over 95% of intercontinental internet traffic crosses armored optical cables resting along the deep ocean floor.'],
        ['rural-broadband', 'note', 'Rural fiber & fixed wireless', 'Reliable connectivity lets smaller towns support remote learning, clinics, and decentralized small businesses.'],
        ['q-grid-comms', 'question', 'How long do cell towers survive blackouts?', 'Examine battery and micro-solar backup rules keeping emergency networks online during severe regional storms.'],
      ],
    },
  ],

  'node-usa': [
    {
      id: 'node-usa-cities',
      title: 'Cities & Metro Regions',
      content:
        'Contrasting historic dense East Coast corridors, sprawling Sunbelt metros, and growing Pacific transit networks.',
      children: [
        ['nyc-rail', 'note', 'New York regional rail scale', 'A massive legacy subway and commuter network enables millions of daily trips inside a tiny land footprint.'],
        ['sunbelt-growth', 'note', 'Sunbelt heat & water planning', 'Rapidly growing southwestern cities face twin challenges of summer pavement heat and constrained Colorado River supply.'],
        ['great-plains-wind', 'note', 'Midwest wind corridor', 'Open central plains produce steady, low-cost wind energy needing stronger transmission ties toward eastern demand.'],
      ],
    },
    {
      id: 'node-usa-water',
      title: 'Major Basins & Coastlines',
      content:
        'Rivers, aquifers, and coastal estuaries defining agriculture, barge freight, and flood risk across the continent.',
      children: [
        ['colorado-basin', 'concept', 'Colorado River compacts', 'Century-old allocation rules collide with hotter droughts and higher evaporation across western reservoirs.'],
        ['chesapeake-bay', 'note', 'Estuary watershed recovery', 'Chesapeake restoration pairs upstream agricultural buffers with urban stormwater upgrades across six states.'],
        ['idea-western-rail', 'idea', 'Intermountain passenger spine', 'Link mid-sized western university cities along existing highway rights-of-way with frequent regional trains.'],
      ],
    },
  ],

  'node-canada': [
    {
      id: 'node-ca-transit',
      title: 'Cities & Mobility in Canada',
      content:
        'Fast-growing Canadian metro regions balancing rapid rail expansion, winter cycling, and northern air/road connections.',
      children: [
        ['montreal-rem', 'note', 'Automated regional metro', 'Montreal light-metro links airport, suburbs, and downtown using lightweight electric driverless trainsets.'],
        ['winter-cycling', 'note', 'Winter bike lane clearing', 'Cities like Montreal and Ottawa show plowed protected lanes stay used through snow when intersections stay clear.'],
        ['trans-canada', 'note', 'Trans-Canada corridor', 'A vast coast-to-coast highway and freight rail spine linking ports in Vancouver and Prince Rupert with Halifax.'],
      ],
    },
    {
      id: 'node-ca-resources',
      title: 'Freshwater & Clean Industry',
      content:
        'Abundant glacial rivers, critical battery minerals, timber heritage, and northern climate adaptation.',
      children: [
        ['st-lawrence', 'concept', 'St. Lawrence Seaway', 'Navigable lock-and-canal system connecting ocean cargo ships directly into the industrial Great Lakes heartland.'],
        ['peatland-fire', 'note', 'Boreal wildfire smoke shifts', 'Drier summers increase deep smoldering peat fires that release stored carbon far longer than brief surface burns.'],
        ['q-northern-food', 'question', 'How to lower Arctic food freight?', 'Compare insulated greenhouses, micro-hydro power, and improved seasonal marine cargo hubs.'],
      ],
    },
  ],

  'node-geography': [
    {
      id: 'node-geo-borders',
      title: 'Regions & Spatial Scale',
      content:
        'Comparing local neighborhood walkability, regional watersheds, national corridors, and planetary climate belts.',
      children: [
        ['megaregions', 'concept', 'Economic megaregions', 'Linked metro clusters like Cascadia or the Great Lakes often share labor, freight, and transit ties across borders.'],
        ['topography-transit', 'note', 'Slope limits for rail & bikes', 'Gentle river valleys and flat terraces suit efficient rail and cycling far better than steep zigzagging ridges.'],
        ['src-osm', 'source', 'OpenStreetMap Data Notes', 'Sample reference entry for collaborative open geographic maps of roads, rail, paths, and forests.', {
          url: 'https://www.openstreetmap.org/',
          creator: 'OpenStreetMap Contributors',
          publicationInfo: 'Open Map Database',
          sourceKind: 'website',
          personalNotes: 'Excellent open data reference for rail and bike network geometry.',
        }],
      ],
    },
    {
      id: 'node-geo-oceans',
      title: 'Coasts & Maritime Geography',
      content:
        'Fjords, straits, barrier islands, and natural harbors guiding shipping lanes and coastal ecology.',
      children: [
        ['shipping-straits', 'note', 'Strategic canals & straits', 'Narrow maritime chokepoints compress global container traffic and amplify rerouting delays during disruptions.'],
        ['estuary-ecosystems', 'note', 'Brackish estuary nurseries', 'Mixing river freshwater with ocean tides creates sheltered rich nurseries for coastal fish and migratory birds.'],
      ],
    },
  ],

  'node-earth': [
    {
      id: 'node-earth-biosphere',
      title: 'Biosphere & Living Soils',
      content:
        'Microbial life, decomposition cycles, pollinators, and living soils tying rock minerals directly into ecosystems.',
      children: [
        ['nitrogen-cycle', 'concept', 'Nitrogen fixation cycle', 'Specialized soil bacteria convert inert atmospheric nitrogen into forms plants can absorb for proteins and leaves.'],
        ['soil-carbon', 'concept', 'Soil organic carbon', 'Root exudates and decayed litter build dark humus that stores massive carbon while holding rainwater like a sponge.'],
        ['peat-bogs', 'note', 'Waterlogged peat archives', 'Acidic, oxygen-poor bogs preserve pollen grains and plant layers for thousands of years without decaying.'],
      ],
    },
    {
      id: 'node-earth-cryosphere',
      title: 'Ice, Snow & Glaciers',
      content:
        'Polar ice caps, mountain snowpacks, and seasonal river ice acting as reflective mirrors and summer water reservoirs.',
      children: [
        ['snowpack-reservoir', 'concept', 'Mountain snowpack storage', 'Winter snow melts gradually through spring and dry summer months, feeding western rivers and hydropower turbines.'],
        ['ice-albedo-loop', 'concept', 'Ice-albedo feedback', 'As bright sea ice melts, darker open ocean absorbs more sunlight, warming water further and accelerating melt.'],
        ['q-glacial-melt', 'question', 'How fast are alpine glaciers shrinking?', 'Track runoff peaks expected as mid-latitude mountain glaciers transition toward rain-dominated seasonal rivers.'],
      ],
    },
  ],
};

export const EXTRA_CROSS_LINKS = [
  // Transportation deep interconnections
  ['node-transportation-brt-lanes', 'node-infrastructure-complete-streets', 'supports', 'Dedicated bus lanes coexist safely alongside protected bikeways and wide sidewalks.'],
  ['node-transportation-frequency-freedom', 'node-transportation-tod-mobility', 'supports', 'Reliable frequent transit makes car-light station neighborhoods genuinely practical.'],
  ['node-transportation-tod-mobility', 'node-infrastructure-missing-middle', 'related_to', 'Gentle medium-density housing around stations sustains strong all-day ridership.'],
  ['node-transportation-rail-freight', 'node-transportation-rail-electrification', 'related_to', 'High-volume freight corridors benefit strongly from overhead electrification on steep grades.'],
  ['node-transportation-inland-barges', 'node-canada-st-lawrence', 'example_of', 'The St. Lawrence Seaway demonstrates low-energy bulk waterway freight.'],
  ['node-transportation-induced-demand', 'node-environment-urban-sprawl', 'leads_to', 'Wider highways invite longer car commutes and outward low-density development.'],
  ['node-transportation-signal-blocks', 'node-transportation-metro-capacity', 'supports', 'Digital signaling expands capacity along existing expensive urban tunnels.'],
  ['node-transportation-idea-through-running', 'node-transportation-regional-rail', 'supports', 'Linking terminal tracks turns separate commuter branches into fluid regional networks.'],
  ['node-transportation-src-itdp', 'node-transportation-brt-lanes', 'supports', 'Planning guide documenting bus rapid transit lane design standards.'],
  ['node-transportation-electric-trucks', 'node-energy-grid-batteries', 'related_to', 'Buffered depot charging smooths evening grid load from heavy freight fleets.'],
  ['node-transportation-roundabouts', 'node-infrastructure-complete-streets', 'related_to', 'Compact roundabouts calm vehicle speeds where walking and cycling paths cross.'],
  ['node-transportation-dedicated-tracks', 'node-canada-q-rail-corridor', 'supports', 'Separating passenger lines from slow freight is central to fast Canadian rail proposals.'],

  // Trees & Environment deep links
  ['node-trees-xylem-phloem', 'node-trees-transpiration', 'explains', 'Leaf evaporation pulls water continuously up through continuous xylem conduits.'],
  ['node-trees-selective-harvest', 'node-infrastructure-mass-timber', 'supports', 'Responsible forestry supplies durable structural timber without clearcutting ecosystems.'],
  ['node-trees-agroforestry', 'node-environment-regenerative-ag', 'example_of', 'Combining tree rows with crops shields soil while capturing extra biomass carbon.'],
  ['node-trees-invasive-pests', 'node-environment-climate-change', 'depends_on', 'Milder winter freezes allow forest pests to expand ranges rapidly.'],
  ['node-trees-dormancy', 'node-geography-subarctic-taiga', 'related_to', 'Cold-tolerance adaptations shape where broadleaf woods give way to spruce taiga.'],
  ['node-environment-riparian-buffers', 'node-trees-roots', 'depends_on', 'Deep bankside tree roots hold soil steady against fast flood currents.'],
  ['node-environment-coastal-marshes', 'node-geography-estuary-ecosystems', 'example_of', 'Estuary marshes filter runoff and lock organic carbon in tidal sediments.'],
  ['node-environment-algal-blooms', 'node-canada-great-lakes', 'related_to', 'Warm shallow Great Lakes basins monitor summer phosphorus runoff closely.'],
  ['node-environment-urban-sprawl', 'node-infrastructure-urban-planning', 'contrasts_with', 'Low-density sprawl opposes compact transit-oriented neighborhood design.'],

  // Science, Technology & Energy deep links
  ['node-science-network-theory', 'node-technology-graph-structures', 'explains', 'Hub-and-bridge math explains why cross-topic links make knowledge brains powerful.'],
  ['node-science-tipping-points', 'node-earth-ice-albedo-loop', 'example_of', 'Ice-albedo amplification demonstrates how feedbacks push systems past thresholds.'],
  ['node-science-infrared-forcing', 'node-earth-greenhouse-effect', 'explains', 'Specific infrared absorption bands trap heat inside the lower atmosphere.'],
  ['node-science-fiber-optics', 'node-infrastructure-subsea-cables', 'explains', 'Protected glass fibers carry nearly all intercontinental data under the oceans.'],
  ['node-science-spectral-signatures', 'node-technology-remote-sensing', 'explains', 'Subtle infrared color shifts reveal forest drought stress from orbit.'],
  ['node-technology-canvas-lod', 'node-technology-human-in-loop', 'related_to', 'Readable visual hierarchy helps people inspect and steer their own knowledge graph.'],
  ['node-technology-data-portability', 'node-technology-local-first', 'supports', 'Open export formats guarantee long-term ownership beyond any single app.'],
  ['node-technology-heat-reuse', 'node-energy-geothermal', 'related_to', 'Low-temperature district thermal loops integrate both ground and server waste heat.'],
  ['node-technology-power-electronics', 'node-energy-hvdc', 'supports', 'Modern solid-state converters cut power loss inside long-distance DC stations.'],
  ['node-energy-v2g', 'node-transportation-ev-efficiency', 'related_to', 'Parked electric fleets double as flexible short-duration neighborhood storage.'],
  ['node-energy-community-solar', 'node-environment-urban-heat', 'contrasts_with', 'Solar parking canopies block sunlight from baking asphalt while generating electricity.'],
  ['node-energy-thermal-storage', 'node-energy-wind-power', 'supports', 'Heated brick stores capture windy overnight surpluses for factory steam.'],
  ['node-energy-underground-lines', 'node-trees-urban-canopy', 'supports', 'Burying neighborhood wires eliminates aggressive canopy trimming around street trees.'],
  ['node-energy-enhanced-geo', 'node-energy-nuclear-baseload', 'related_to', 'Both provide steady weather-independent low-carbon electricity alongside renewables.'],

  // Infrastructure, USA, Canada, Geography, Earth deep links
  ['node-infrastructure-adaptive-reuse', 'node-science-low-carbon-cement', 'related_to', 'Reusing existing concrete frames avoids manufacturing fresh carbon-heavy cement.'],
  ['node-infrastructure-civic-libraries', 'node-environment-urban-heat', 'supports', 'Air-conditioned public buildings protect vulnerable residents during extreme heat waves.'],
  ['node-usa-colorado-basin', 'node-earth-snowpack-reservoir', 'depends_on', 'Western reservoirs depend overwhelmingly on Rocky Mountain winter snowpack melt.'],
  ['node-usa-great-plains-wind', 'node-energy-hvdc', 'depends_on', 'Stronger east-west transmission ties move steady prairie wind to coastal cities.'],
  ['node-usa-nyc-rail', 'node-transportation-idea-through-running', 'related_to', 'Connecting stub-end commuter lines across Manhattan unlocks seamless regional travel.'],
  ['node-usa-sunbelt-growth', 'node-environment-urban-heat', 'related_to', 'Fast desert city expansion intensifies shade, roof albedo, and water planning urgency.'],
  ['node-usa-chesapeake-bay', 'node-environment-riparian-buffers', 'example_of', 'Large-scale estuary recovery relying on upstream vegetated stream buffers.'],
  ['node-canada-montreal-rem', 'node-transportation-regional-rail', 'example_of', 'Automated electric light metro tying suburbs, core, and airport seamlessly.'],
  ['node-canada-winter-cycling', 'node-infrastructure-complete-streets', 'example_of', 'Consistent snow plowing keeps protected bike lanes safe and active all winter.'],
  ['node-canada-peatland-fire', 'node-earth-peat-bogs', 'related_to', 'Drier summers expose ancient carbon-rich peat layers to long smoldering burns.'],
  ['node-canada-trans-canada', 'node-geography-mountain-passes', 'depends_on', 'Western highway and rail corridors thread through steep Rocky Mountain passes.'],
  ['node-geography-megaregions', 'node-usa-northeast-corridor', 'example_of', 'Dense multi-city corridors illustrate how shared rail unites metropolitan economies.'],
  ['node-geography-topography-transit', 'node-transportation-rail-freight', 'explains', 'Gentle grades dramatically reduce fuel and braking wear on heavy freight trains.'],
  ['node-geography-src-osm', 'node-geography-gis-layers', 'supports', 'Open vector datasets power mapping of rail lines, trails, and green corridors.'],
  ['node-earth-soil-carbon', 'node-environment-regenerative-ag', 'supports', 'Healthy soil humus simultaneously stores carbon and buffers agricultural drought.'],
  ['node-earth-nitrogen-cycle', 'node-trees-mycorrhizae', 'related_to', 'Soil microbes and fungi exchange vital nitrogen compounds directly with plant roots.'],
  ['node-earth-ice-albedo-loop', 'node-environment-albedo', 'depends_on', 'Bright snow and ice reflect far more solar radiation than dark open ocean water.'],
  ['node-earth-snowpack-reservoir', 'node-energy-hydroelectricity', 'supports', 'Gradual spring snowmelt feeds reservoirs that power summer hydroelectric generation.'],
];
