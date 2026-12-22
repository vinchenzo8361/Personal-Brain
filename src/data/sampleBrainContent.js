/**
 * Structured sample knowledge content for the initial starter brain.
 *
 * Designed strictly for demonstrating a mature, interconnected knowledge
 * network (~200 nodes across 11 topics). Entries use realistic sample text
 * and are all marked `isSample: true` when seeded so users can edit or remove
 * them freely.
 *
 * Tuple format for child items:
 *   [idSuffix, type, title, content, extraSourceMeta?]
 */

export const SAMPLE_TOPICS = [
  {
    id: 'node-trees',
    title: 'Trees',
    angleDeg: -146,
    radius: 390,
    x: -320,
    y: -255,
    trunkAngleDeg: -144,
    content:
      'Long-lived woody plants forming the structural backbone of forests, stabilizing soils, moderating microclimates, and storing carbon for decades to centuries.',
    subtopics: [
      {
        id: 'node-trees-roots',
        title: 'Roots & Underground Networks',
        content:
          'Anchor trunks against wind, draw water and minerals from soil, and form symbiotic partnerships with soil fungi.',
        children: [
          ['root-absorption', 'concept', 'Root absorption', 'Fine root hairs dramatically expand surface area to absorb water and dissolved minerals like nitrogen and phosphorus.'],
          ['mycorrhizae', 'concept', 'Mycorrhizal fungi', 'Symbiotic fungal threads exchange soil minerals and water for sugars produced by the host tree.'],
          ['soil-chemistry', 'note', 'Soil structure & pH', 'Loamy, aerated soil with balanced acidity lets roots breathe and access micronutrients more easily than compacted clay.'],
          ['deep-vs-shallow', 'note', 'Taproots vs. wide mats', 'Many mature trees spread most absorbing roots in the top meter of soil rather than diving deep straight down.'],
          ['q-root-signals', 'question', 'How strongly do trees share resources?', 'Explore how much carbon moves through fungal networks versus simply staying with the tree that produced it.'],
        ],
      },
      {
        id: 'node-trees-leaves',
        title: 'Leaves & Photosynthesis',
        content:
          'Foliage captures sunlight, exchanges gases through microscopic pores, and drives the energy supply of the entire tree.',
        children: [
          ['photosynthesis', 'concept', 'Photosynthesis', 'Light energy converts water and carbon dioxide into glucose while releasing oxygen as a byproduct.'],
          ['stomata', 'note', 'Stomata regulation', 'Guard cells open and close leaf pores to balance carbon dioxide intake against water loss on hot days.'],
          ['chlorophyll', 'note', 'Seasonal leaf color', 'As daylight shortens, trees break down green chlorophyll, revealing yellow and orange pigments underneath.'],
          ['transpiration', 'concept', 'Transpiration cooling', 'Water evaporating from leaves pulls moisture upward from roots and cools surrounding air noticeably.'],
        ],
      },
      {
        id: 'node-trees-carbon',
        title: 'Growth & Carbon Storage',
        content:
          'Woody biomass accumulates annually, locking atmospheric carbon in trunks, branches, roots, and forest floor organic matter.',
        children: [
          ['carbon-absorption', 'concept', 'Carbon absorption', 'Growing forests act as active carbon sinks by incorporating atmospheric CO₂ into durable cellulose and lignin.'],
          ['growth-rings', 'note', 'Annual growth rings', 'Ring width reflects rainfall, temperature, and competition, creating natural climate archives spanning centuries.'],
          ['old-growth', 'note', 'Old-growth carbon stores', 'While younger trees grow rapidly by percentage, mature old-growth forests hold vast total carbon in trunks and soils.'],
          ['src-usda', 'source', 'USDA Forest Service — Tree Basics', 'Reference guide covering tree anatomy, photosynthesis, and forest carbon storage.', {
            url: 'https://www.fs.usda.gov/',
            creator: 'USDA Forest Service',
            publicationInfo: 'Educational Guide (Sample Reference)',
            sourceKind: 'website',
            personalNotes: 'Helpful baseline for verifying canopy and growth definitions.',
          }],
        ],
      },
      {
        id: 'node-trees-ecosystems',
        title: 'Habitats & Deforestation',
        content:
          'Forest canopies shelter wildlife, filter watersheds, and face pressure from clearing, pests, and drought stress.',
        children: [
          ['canopy-layers', 'note', 'Multi-layer canopy', 'Emergent crowns, understory shrubs, and leaf litter each create distinct habitats for birds, insects, and fungi.'],
          ['deforestation', 'concept', 'Deforestation impacts', 'Removing forest cover accelerates soil erosion, disrupts local rainfall, fragments habitats, and releases stored carbon.'],
          ['reforestation', 'note', 'Natural regeneration vs. planting', 'Protecting young native sprouts often outperforms single-species tree plantations in long-term survival and biodiversity.'],
          ['urban-canopy', 'note', 'Urban tree lifespan', 'Street trees frequently struggle with salt runoff, narrow soil vaults, and overhead wire trimming compared with park trees.'],
          ['idea-shade-corridor', 'idea', 'Connected urban shade corridors', 'Thought: continuous strips of street trees likely cool walking routes far better than scattered isolated park trees.'],
          ['q-species-mix', 'question', 'Which urban trees survive hotter summers?', 'Compare drought-tolerant native species for cities facing longer heat waves and compacted soils.'],
        ],
      },
      {
        id: 'node-trees-types',
        title: 'Tree Diversity & Species',
        content:
          'Contrasting deciduous broadleaf trees, needle-bearing conifers, and specialized coastal or alpine species.',
        children: [
          ['deciduous-vs-conifer', 'concept', 'Deciduous vs. evergreen', 'Broadleaf trees shed leaves to conserve moisture in winter, while waxy conifer needles persist across harsh seasons.'],
          ['maple-birch', 'note', 'Temperate hardwood guilds', 'Maples, oaks, and birches dominate northeastern woods, turning autumn sunlight into rich seasonal leaf litter.'],
          ['bark-protection', 'note', 'Bark defense mechanisms', 'Thick ridged bark insulates living cambium tissue from winter frost, boring insects, and low ground fires.'],
        ],
      },
    ],
  },

  {
    id: 'node-environment',
    title: 'Environment',
    angleDeg: -108,
    radius: 470,
    x: -145,
    y: -445,
    trunkAngleDeg: -102,
    content:
      'Biological and physical surroundings supporting life, including climate regulation, pollution control, biodiversity, and conservation policy.',
    subtopics: [
      {
        id: 'node-env-climate',
        title: 'Climate Systems & Change',
        content:
          'Long-term shifts in temperature, precipitation, and atmospheric energy balance driven by natural cycles and human activity.',
        children: [
          ['climate-change', 'concept', 'Climate change', 'Persistent changes in global averages and extremes caused largely by rising greenhouse gas concentrations.'],
          ['urban-heat', 'concept', 'Urban heat islands', 'Asphalt, concrete, and waste heat make dense cities measurably warmer than nearby vegetated regions.'],
          ['albedo', 'note', 'Surface albedo effect', 'Light-colored snow and reflective roofs bounce sunlight away, while dark surfaces absorb and re-radiate heat.'],
          ['src-ipcc', 'source', 'Climate Assessment Summary', 'Sample reference entry for physical climate science reports and mitigation pathways.', {
            url: 'https://www.ipcc.ch/',
            creator: 'IPCC (Sample Entry)',
            publicationInfo: 'Synthesis Report',
            sourceKind: 'paper',
            personalNotes: 'Track key baseline definitions for emissions and warming scenarios.',
          }],
        ],
      },
      {
        id: 'node-env-biodiversity',
        title: 'Biodiversity & Conservation',
        content:
          'Variety of species, genes, and ecosystems that make natural systems resilient to disease, drought, and disruption.',
        children: [
          ['wetlands', 'concept', 'Wetland filtration', 'Marshes and bogs trap sediment, absorb flood surges, store peat carbon, and purify runoff naturally.'],
          ['pollinators', 'note', 'Pollinator habitats', 'Native wildflower strips near farms and suburbs support bees, butterflies, and food crop yields.'],
          ['wildlife-corridors', 'idea', 'Highway wildlife overpasses', 'Vegetated crossings reconnect fragmented forests so large mammals can migrate safely across highways.'],
          ['q-rewilding', 'question', 'Where does urban rewilding work best?', 'Investigate how small native meadow conversions lower lawn upkeep while boosting insect diversity.'],
        ],
      },
      {
        id: 'node-env-air-waste',
        title: 'Air Quality & Circularity',
        content:
          'Reducing particulate emissions, recovering materials, and keeping pollution out of air, soil, and waterways.',
        children: [
          ['air-particulates', 'note', 'PM2.5 health effects', 'Fine airborne particles from smoke, brake dust, and combustion penetrate deep into lungs and worsen respiratory illness.'],
          ['circular-economy', 'concept', 'Circular material loops', 'Designing products for repair, reuse, and clean recycling reduces raw extraction and landfill methane.'],
          ['microplastics', 'question', 'How fast do tire particles enter rivers?', 'Look into stormwater filtration traps designed to catch road-wear microplastics before reaching streams.'],
        ],
      },
    ],
  },

  {
    id: 'node-science',
    title: 'Science',
    angleDeg: -72,
    radius: 380,
    x: 130,
    y: -360,
    trunkAngleDeg: -68,
    content:
      'Systematic inquiry into the natural world through observation, experiments, testable models, and peer-reviewed evidence.',
    subtopics: [
      {
        id: 'node-sci-physics',
        title: 'Physics & Mechanics',
        content:
          'Fundamental laws governing energy, motion, thermodynamics, waves, and electromagnetism.',
        children: [
          ['thermodynamics', 'concept', 'Laws of thermodynamics', 'Energy is conserved in total, while every real transformation loses some usable energy as dispersed heat.'],
          ['electromagnetism', 'concept', 'Electromagnetism', 'Changing magnetic fields induce electric currents—the core principle behind generators, motors, and transformers.'],
          ['aerodynamics', 'note', 'Drag & streamlining', 'At highway and rail speeds, air resistance grows with the square of velocity, dominating propulsion energy demand.'],
          ['q-superconductors', 'question', 'Will practical grid superconductors arrive?', 'Track realistic temperature, cooling cost, and manufacturing constraints for low-loss transmission cables.'],
        ],
      },
      {
        id: 'node-sci-biology',
        title: 'Biology & Ecology',
        content:
          'Study of living organisms, cellular processes, genetics, and ecological relationships across scales.',
        children: [
          ['cell-energy', 'concept', 'Cellular respiration', 'Cells break down glucose with oxygen to release usable ATP energy, effectively reversing photosynthesis chemistry.'],
          ['feedback-loops', 'concept', 'Ecological feedback loops', 'Amplifying loops accelerate change (e.g., melting ice lowering albedo), while stabilizing loops dampen swings.'],
          ['biomimicry', 'idea', 'Biomimicry in engineering', 'Inspect termite mounds, leaf veins, and kingfisher beaks for clues to passive cooling and quieter high-speed shapes.'],
        ],
      },
      {
        id: 'node-sci-chemistry',
        title: 'Chemistry & Materials',
        content:
          'Atomic structure, reactions, catalysis, and engineered materials underpinning batteries, steel, and concrete.',
        children: [
          ['lithium-chemistry', 'note', 'Battery cathode chemistries', 'LFP cells trade slightly lower energy density for long cycle life, thermal stability, and cobalt-free sourcing.'],
          ['low-carbon-cement', 'concept', 'Low-carbon cement', 'Replacing part of traditional clinker with supplementary materials cuts industrial CO₂ emissions significantly.'],
          ['green-steel', 'note', 'Hydrogen & electric arc steel', 'Recycling scrap in electric furnaces and reducing iron ore with green hydrogen slashes steelmaking emissions.'],
          ['src-nature', 'source', 'Materials & Energy Review Journal', 'Placeholder scientific journal source for tracking peer-reviewed breakthroughs.', {
            url: 'https://www.nature.com/',
            creator: 'Nature Portfolio (Sample Entry)',
            publicationInfo: 'Academic Journal',
            sourceKind: 'paper',
            personalNotes: 'Use to save specific paper links as they are read.',
          }],
        ],
      },
      {
        id: 'node-sci-earth-sys',
        title: 'Measurement & Modeling',
        content:
          'Experimental design, uncertainty intervals, instrumentation, and mathematical simulations behind scientific findings.',
        children: [
          ['uncertainty-ranges', 'concept', 'Confidence & uncertainty', 'Good models communicate error bars and competing assumptions instead of presenting single fragile predictions.'],
          ['reproducibility', 'note', 'Peer review & replication', 'Independent reproduction catches hidden measurement errors and strengthens confidence across disciplines.'],
          ['dimensional-analysis', 'note', 'Back-of-the-envelope checks', 'Quick unit and order-of-magnitude estimates catch unrealistic engineering claims within seconds.'],
        ],
      },
    ],
  },

  {
    id: 'node-technology',
    title: 'Technology',
    angleDeg: -48,
    radius: 615,
    x: 425,
    y: -455,
    trunkAngleDeg: -38,
    content:
      'Applied computing, sensing, software architecture, and automation tools that transform how societies learn, build, and coordinate.',
    subtopics: [
      {
        id: 'node-tech-software',
        title: 'Software & Data Systems',
        content:
          'Databases, local-first applications, graph data structures, and reliable tools designed for human longevity.',
        children: [
          ['local-first', 'concept', 'Local-first software', 'Apps store primary data directly on the user device for instant speed, offline reliability, and long-term ownership.'],
          ['graph-structures', 'concept', 'Knowledge graphs', 'Representing entities as nodes and typed relationships lets ideas connect flexibly without rigid folder hierarchies.'],
          ['indexeddb-notes', 'note', 'Browser IndexedDB', 'Built-in transactional browser database suited for storing structured records offline without a remote server.'],
          ['idea-personal-rag', 'idea', 'Offline study review prompts', 'Pair a local knowledge graph with periodic human-reviewed prompts instead of black-box auto-rewriting.'],
        ],
      },
      {
        id: 'node-tech-sensors',
        title: 'Sensors & Digital Twins',
        content:
          'Environmental monitoring networks, satellite imaging, and virtual models that mirror physical infrastructure.',
        children: [
          ['remote-sensing', 'concept', 'Satellite remote sensing', 'Multispectral orbital imagery measures forest canopy loss, surface temperature, and snowpack changes globally.'],
          ['smart-sensors', 'note', 'Air & traffic sensors', 'Low-cost distributed sensors map neighborhood air quality peaks and real-time transit bottlenecks.'],
          ['lidar-mapping', 'note', 'LiDAR canopy scanning', 'Laser pulses measure tree heights, terrain elevation, and slope stability beneath dense forest cover.'],
        ],
      },
      {
        id: 'node-tech-ai',
        title: 'Automation & Modeling',
        content:
          'Pattern matching, forecasting, and optimization systems supporting science, grids, and research workflows.',
        children: [
          ['weather-ml', 'note', 'Data-driven weather models', 'Hybrid physics-and-ML forecasts improve medium-range storm tracking while using less supercomputer energy.'],
          ['grid-optimization', 'concept', 'Demand-response automation', 'Smart scheduling shifts EV charging and heat pump pre-heating toward abundant renewable generation hours.'],
          ['q-data-bias', 'question', 'How to flag uncertain model outputs?', 'Design interfaces that clearly separate verified facts from probabilistic suggestions and guesses.'],
        ],
      },
    ],
  },

  {
    id: 'node-energy',
    title: 'Energy',
    angleDeg: -16,
    radius: 645,
    x: 625,
    y: -155,
    trunkAngleDeg: -14,
    content:
      'Production, conversion, storage, and distribution of electricity and fuel powering homes, industry, and mobility.',
    subtopics: [
      {
        id: 'node-energy-renewables',
        title: 'Renewable Generation',
        content:
          'Low-emissions electricity from solar radiation, wind currents, flowing water, and Earth geothermal heat.',
        children: [
          ['solar-pv', 'concept', 'Solar photovoltaics', 'Silicon cells convert photons directly into direct current electricity with falling manufacturing costs.'],
          ['wind-power', 'concept', 'Onshore & offshore wind', 'Larger rotor diameters capture steadier high-altitude winds, especially over open coastal waters.'],
          ['hydroelectricity', 'concept', 'Hydroelectric power', 'Falling water spins turbines with rapid dispatchability, providing valuable grid balancing alongside wind and solar.'],
          ['geothermal', 'note', 'District geothermal loops', 'Shared shallow boreholes exchange heat with stable ground temperatures to warm and cool city blocks.'],
        ],
      },
      {
        id: 'node-energy-storage',
        title: 'Storage & Grids',
        content:
          'Balancing variable generation with round-the-clock demand through batteries, pumped hydro, and transmission lines.',
        children: [
          ['grid-batteries', 'concept', 'Utility battery storage', 'Grid-scale lithium and iron-air batteries absorb midday solar surplus and shave evening peak demand.'],
          ['pumped-hydro', 'note', 'Pumped-storage hydro', 'Pumping water uphill during low-demand hours stores mechanical energy reliably for decades.'],
          ['hvdc', 'concept', 'HVDC transmission', 'High-voltage direct current lines move bulk electricity across long distances with lower resistive losses.'],
          ['q-seasonal-storage', 'question', 'What solves multi-week winter lulls?', 'Compare overbuilding renewables, long-distance interconnections, hydrogen, and thermal storage.'],
        ],
      },
      {
        id: 'node-energy-efficiency',
        title: 'Electrification & Efficiency',
        content:
          'Replacing combustion processes with higher-efficiency electric alternatives and reducing wasted energy.',
        children: [
          ['heat-pumps', 'concept', 'Heat pumps', 'Moving existing heat instead of burning fuel yields 2.5–4x more thermal energy per unit of electricity used.'],
          ['passive-house', 'note', 'Envelope insulation', 'Tight air sealing, triple glazing, and heat-recovery ventilation cut heating loads before sizing equipment.'],
          ['src-iea', 'source', 'Global Energy Outlook Notes', 'Sample reference placeholder tracking electrification trends and grid investments.', {
            url: 'https://www.iea.org/',
            creator: 'IEA (Sample Entry)',
            publicationInfo: 'Annual Outlook',
            sourceKind: 'report',
            personalNotes: 'Cross-check grid storage capacity assumptions annually.',
          }],
        ],
      },
    ],
  },

  {
    id: 'node-transportation',
    title: 'Transportation',
    angleDeg: 10,
    radius: 390,
    x: 385,
    y: 68,
    trunkAngleDeg: 10,
    content:
      'Systems moving people and freight across cities, regions, and continents via rail, road, air, water, and active modes.',
    subtopics: [
      {
        id: 'node-trans-rail',
        title: 'Railways & Transit',
        content:
          'Steel-on-steel guidance delivers minimal rolling resistance, high passenger capacity, and efficient electrification.',
        children: [
          ['rail-electrification', 'concept', 'Rail electrification', 'Overhead catenary lines power heavy passenger and freight trains directly from the grid without heavy onboard batteries.'],
          ['high-speed-rail', 'note', 'Regional high-speed rail', 'Competitive door-to-door on 200–700 km corridors, replacing short-haul flights between dense city pairs.'],
          ['metro-capacity', 'note', 'Dedicated rapid transit', 'Grade-separated rail moves far more people per meter of corridor width than multi-lane urban highways.'],
          ['idea-night-trains', 'idea', 'Revived intercity sleeper rail', 'Comfortable overnight rail links turn 800–1,200 km trips into productive sleep instead of airport transfers.'],
        ],
      },
      {
        id: 'node-trans-auto',
        title: 'Automobiles & EVs',
        content:
          'Road vehicles evolving from internal combustion engines toward battery-electric drivetrains and lighter designs.',
        children: [
          ['ev-efficiency', 'concept', 'Electric vehicle drivetrains', 'Electric motors convert over 80% of grid energy to wheel motion versus ~20–30% in typical combustion engines.'],
          ['vehicle-emissions', 'concept', 'Tailpipe carbon emissions', 'Road transport remains a leading source of CO₂ and urban NOx emissions where fossil fuels dominate.'],
          ['charging-corridors', 'note', 'Fast-charging networks', 'Standardized connectors and highway charging hubs alleviate range anxiety on longer intercity drives.'],
        ],
      },
      {
        id: 'node-trans-aviation',
        title: 'Aviation & Maritime',
        content:
          'Hard-to-electrify long-haul travel modes exploring efficiency gains, sustainable fuels, and route optimization.',
        children: [
          ['aviation-saf', 'note', 'Sustainable aviation fuel', 'Drop-in synthetic or bio-based fuels can cut lifecycle aviation emissions, though feedstock supply remains tight.'],
          ['maritime-wind', 'idea', 'Rotor-sail cargo ships', 'Modern rigid wing sails harness ocean winds to reduce bunker fuel consumption on open freight routes.'],
          ['container-ports', 'note', 'Intermodal freight yards', 'Standard shipping containers let cranes transfer cargo seamlessly from ocean ships onto freight trains.'],
          ['q-rail-vs-air', 'question', 'Where does rail beat flying overall?', 'Map total travel time including security, boarding buffers, and city-center station access across corridors.'],
        ],
      },
      {
        id: 'node-trans-active',
        title: 'Active Mobility & Micromobility',
        content:
          'Walking, cycling, e-bikes, and small electric vehicles handling the vast majority of short neighborhood trips.',
        children: [
          ['ebike-efficiency', 'concept', 'E-bike energy advantage', 'Electric bicycles move a commuter roughly 20–40x further per kilowatt-hour than a full-size passenger car.'],
          ['bike-parking', 'note', 'Secure station bike hubs', 'Covered, monitored bicycle parking at rail stations dramatically expands how far people live comfortably from transit.'],
          ['cargo-bikes', 'note', 'Last-mile cargo delivery', 'Electric cargo bikes navigate dense historic streets quietly while replacing short van stops.'],
        ],
      },
    ],
  },

  {
    id: 'node-infrastructure',
    title: 'Infrastructure',
    angleDeg: 14,
    radius: 795,
    x: 780,
    y: 190,
    trunkAngleDeg: 16,
    content:
      'Long-lived physical networks—cities, bridges, pipes, power lines, and broadband—that sustain daily life and resilience.',
    subtopics: [
      {
        id: 'node-infra-urban',
        title: 'Urban Planning & Mobility',
        content:
          'Land use, zoning, street design, and tree canopy placement shape how safely and efficiently neighborhoods function.',
        children: [
          ['urban-planning', 'concept', 'Transit-oriented planning', 'Housing and daily errands clustered around transit stations shorten trips and reduce car dependency.'],
          ['sponge-cities', 'concept', 'Permeable sponge streets', 'Bioswales, rain gardens, and permeable paving absorb storm surges before sewers overflow.'],
          ['complete-streets', 'note', 'Protected bike & walk lanes', 'Separated sidewalks, curb extensions, and cycle tracks dramatically lower traffic injury rates for all ages.'],
          ['idea-15min', 'idea', 'Neighborhood micro-hubs', 'Co-locating libraries, clinics, bike share, and parcel lockers reduces redundant neighborhood delivery trips.'],
        ],
      },
      {
        id: 'node-infra-water',
        title: 'Water & Wastewater',
        content:
          'Treatment plants, aqueducts, reservoirs, and leak-detection sensors ensuring safe drinking water and clean rivers.',
        children: [
          ['stormwater-mgmt', 'note', 'Stormwater retention', 'Extreme rainfall events overwhelm older combined sewer pipes, motivating separated green infrastructure.'],
          ['desalination', 'note', 'Membrane desalination', 'Reverse osmosis supplies coastal arid cities at higher electricity cost and requires careful brine dispersal.'],
          ['q-pipe-leaks', 'question', 'How much city water is lost to leaks?', 'Explore acoustic leak sensors that pinpoint aging underground main breaks before sinkholes form.'],
        ],
      },
      {
        id: 'node-infra-built',
        title: 'Bridges & Materials',
        content:
          'Structural engineering standards, maintenance lifecycles, and climate-resilient building materials.',
        children: [
          ['mass-timber', 'concept', 'Mass timber construction', 'Cross-laminated timber beams offer strong, lighter alternatives to steel and store carbon harvested from managed forests.'],
          ['thermal-resilience', 'note', 'Freeze-thaw durability', 'Bridges and roads in northern climates suffer accelerated cracking as winter freeze-thaw cycles intensify.'],
          ['src-asce', 'source', 'Civil Infrastructure Briefing', 'Sample reference entry covering lifecycle maintenance for bridges, grids, and transit.', {
            url: 'https://www.asce.org/',
            creator: 'Civil Engineering Society (Sample)',
            publicationInfo: 'Infrastructure Report',
            sourceKind: 'report',
            personalNotes: 'Good framing for deferred maintenance trade-offs.',
          }],
        ],
      },
    ],
  },

  {
    id: 'node-usa',
    title: 'USA',
    angleDeg: 55,
    radius: 470,
    x: 270,
    y: 385,
    trunkAngleDeg: 62,
    content:
      'Spanning coasts, plains, deserts, mountain ranges, and temperate forests across fifty states and diverse climate regions.',
    subtopics: [
      {
        id: 'node-usa-geography',
        title: 'Geography & Regions',
        content:
          'Distinct North American landforms shaping settlement patterns, watersheds, and transport corridors.',
        children: [
          ['continental-divide', 'concept', 'Continental Divide', 'High Rocky Mountain ridge separating river basins flowing toward the Pacific from those draining east.'],
          ['pnw-forests', 'note', 'Pacific Northwest forests', 'Moisture-laden ocean air nurtures temperate rainforests of Douglas fir, cedar, and thick understory moss.'],
          ['mississippi-basin', 'note', 'Mississippi River watershed', 'Drains a huge portion of the central interior, linking Midwest agriculture with Gulf coast shipping.'],
        ],
      },
      {
        id: 'node-usa-parks',
        title: 'Parks & Ecosystems',
        content:
          'National parks and protected public lands preserving deserts, glaciers, giant sequoias, and wetlands.',
        children: [
          ['redwoods', 'note', 'Coastal redwood ecology', 'Fog drip provides essential summer moisture allowing ancient coastal trees to exceed 100 meters in height.'],
          ['wildfire-mgmt', 'concept', 'Wildfire risk management', 'Hotter droughts and historic fire suppression interact to increase severe western wildfire seasons.'],
          ['q-prescribed-burns', 'question', 'How often should forests undergo prescribed burns?', 'Check ecological burn cycles needed to clear ladder fuels without harming mature canopy trees.'],
        ],
      },
      {
        id: 'node-usa-energy-trans',
        title: 'Corridors & Grids',
        content:
          'Interstate highways, regional freight rail, and three largely separate continental electrical interconnections.',
        children: [
          ['northeast-corridor', 'note', 'Northeast rail corridor', 'Electrified passenger spine connecting Boston, New York, Philadelphia, and Washington, D.C.'],
          ['three-grids', 'note', 'Regional power grids', 'Eastern, Western, and Texas interconnections require stronger ties to share wind and solar across time zones.'],
          ['src-usgs', 'source', 'USGS Earth & Water Maps', 'Sample reference entry for U.S. topographic, river basin, and land-cover datasets.', {
            url: 'https://www.usgs.gov/',
            creator: 'U.S. Geological Survey',
            publicationInfo: 'Public Data Portal',
            sourceKind: 'website',
            personalNotes: 'Great map reference for watershed boundaries.',
          }],
        ],
      },
    ],
  },

  {
    id: 'node-canada',
    title: 'Canada',
    angleDeg: 112,
    radius: 410,
    x: -165,
    y: 375,
    trunkAngleDeg: 116,
    content:
      'Second-largest country by land area, defined by vast boreal forests, Arctic coastlines, abundant freshwater, and northern geography.',
    subtopics: [
      {
        id: 'node-ca-boreal',
        title: 'Boreal Forest & Peatlands',
        content:
          'Broad northern forest belt stretching coast to coast, storing immense carbon inside trees, moss, and wet soils.',
        children: [
          ['boreal-sink', 'concept', 'Boreal carbon storage', 'Cold temperatures slow decomposition, allowing deep peatlands and forest floors to hold carbon for millennia.'],
          ['canadian-shield', 'note', 'Canadian Shield bedrock', 'Ancient exposed granite dotted with spruce forests and thousands of glacial lakes across central Canada.'],
          ['src-nrcan', 'source', 'Natural Resources Canada — Forests', 'Sample reference covering boreal forest area, ecosystems, and wildfire statistics.', {
            url: 'https://natural-resources.canada.ca/',
            creator: 'Natural Resources Canada',
            publicationInfo: 'Government Reference',
            sourceKind: 'website',
            personalNotes: 'Useful source for forest area and permafrost context.',
          }],
        ],
      },
      {
        id: 'node-ca-regions',
        title: 'Provinces & Watersheds',
        content:
          'Ten provinces and three territories spanning Atlantic Maritimes, Great Lakes lowlands, Prairies, Rockies, and Arctic.',
        children: [
          ['great-lakes', 'concept', 'Great Lakes Basin', 'Five connected freshwater lakes shared between Ontario and eight U.S. states, supporting major cities and shipping.'],
          ['hydro-provinces', 'note', 'Hydro-rich power grids', 'Quebec, British Columbia, and Manitoba generate a large share of electricity from flexible hydroelectric dams.'],
          ['q-rail-corridor', 'question', 'Can eastern Canada build faster passenger rail?', 'Evaluate high-frequency or high-speed links along the densely populated Windsor–Quebec City corridor.'],
        ],
      },
      {
        id: 'node-ca-north',
        title: 'Arctic & Permafrost',
        content:
          'Northern tundra landscapes undergoing rapid warming with implications for roads, buildings, and stored soil carbon.',
        children: [
          ['permafrost-thaw', 'concept', 'Permafrost thaw', 'Warming ground loses structural strength under northern infrastructure and risks releasing trapped methane and CO₂.'],
          ['ice-roads', 'note', 'Seasonal ice roads', 'Remote northern communities rely on frozen winter lake routes for heavy freight deliveries during short cold windows.'],
          ['idea-northern-microgrids', 'idea', 'Hybrid northern microgrids', 'Pairing local wind, solar, and battery storage reduces costly diesel flown or barged into remote Arctic towns.'],
        ],
      },
    ],
  },

  {
    id: 'node-geography',
    title: 'Geography',
    angleDeg: 152,
    radius: 615,
    x: -555,
    y: 295,
    trunkAngleDeg: 152,
    content:
      'Spatial understanding of landscapes, borders, trade corridors, elevation, climate zones, and how people interact with place.',
    subtopics: [
      {
        id: 'node-geo-landforms',
        title: 'Landforms & Biomes',
        content:
          'Mountains, plains, deltas, deserts, tundra, and rainforests shaped by tectonics, erosion, latitude, and rainfall.',
        children: [
          ['rain-shadows', 'concept', 'Mountain rain shadows', 'Moist air rises and rains on windward slopes, leaving dry desert valleys on the downwind side.'],
          ['biome-bands', 'note', 'Latitude & biome zones', 'Sunlight angle and prevailing winds organize forests, grasslands, and deserts into broad planetary belts.'],
          ['river-deltas', 'note', 'Fertile delta plains', 'Nutrient-rich silt makes river deltas ideal for farming, though sea-level rise and subsidence heighten flood risks.'],
        ],
      },
      {
        id: 'node-geo-maps',
        title: 'Cartography & Spatial Data',
        content:
          'Projections, GIS layers, and coordinate systems turning complex three-dimensional geography into readable maps.',
        children: [
          ['map-projections', 'concept', 'Map projection trade-offs', 'Flattening a sphere always distorts either area, shape, distance, or compass direction—never zero distortion.'],
          ['gis-layers', 'note', 'GIS overlay analysis', 'Stacking elevation, floodplains, canopy cover, and transit stops reveals underserved areas immediately.'],
          ['idea-watershed-maps', 'idea', 'Boundary-free watershed maps', 'Viewing cities grouped by river basin rather than political borders clarifies shared water responsibilities.'],
        ],
      },
      {
        id: 'node-geo-human',
        title: 'Settlement & Trade Routes',
        content:
          'Why cities cluster along navigable harbors, river confluences, mountain passes, and fertile valleys.',
        children: [
          ['port-cities', 'note', 'Harbor & rail gateways', 'Deep natural ports connected directly to inland rail corridors historically grew into major trade hubs.'],
          ['mountain-passes', 'note', 'Pass corridors', 'Low saddles through mountain chains steer highways, railways, and telegraph cables for centuries.'],
          ['q-shrinking-regions', 'question', 'How does geography shape remote transit?', 'Compare rural hub-and-spoke bus networks with regional rail stops in low-density corridors.'],
        ],
      },
      {
        id: 'node-geo-climate-zones',
        title: 'Climate Zones & Coasts',
        content:
          'Regional temperature and precipitation signatures governed by latitude, ocean warmth, elevation, and continentality.',
        children: [
          ['coastal-moderation', 'concept', 'Maritime vs. continental', 'Oceans warm and cool slowly, buffering coastal winters compared with sharp inland seasonal swings.'],
          ['monsoon-winds', 'note', 'Seasonal monsoon shifts', 'Differential heating between continents and warm seas reverses prevailing winds and drives wet seasons.'],
          ['subarctic-taiga', 'note', 'Subarctic transition belt', 'Northern zones shift gradually from dense spruce forests into windswept treeless tundra.'],
        ],
      },
    ],
  },

  {
    id: 'node-earth',
    title: 'Earth',
    angleDeg: 176,
    radius: 445,
    x: -445,
    y: 25,
    trunkAngleDeg: 176,
    content:
      'Interlocking planetary systems—atmosphere, hydrosphere, lithosphere, and biosphere—regulating habitability and natural cycles.',
    subtopics: [
      {
        id: 'node-earth-atmosphere',
        title: 'Atmosphere & Cycles',
        content:
          'Layered gases protecting Earth surface, redistributing equatorial heat, and cycling carbon, nitrogen, and water.',
        children: [
          ['carbon-cycle', 'concept', 'Global carbon cycle', 'Continuous exchange of carbon among atmosphere, oceans, living organisms, soils, and deep sedimentary rocks.'],
          ['greenhouse-effect', 'note', 'Greenhouse effect', 'Heat-trapping gases keep Earth surface warm enough for liquid water, though elevated levels shift climate balance.'],
          ['jet-stream', 'note', 'Jet stream patterns', 'High-altitude wind ribbons steer mid-latitude storm tracks and influence persistent heat domes or cold snaps.'],
        ],
      },
      {
        id: 'node-earth-water',
        title: 'Hydrosphere & Freshwater',
        content:
          'Oceans, glaciers, groundwater aquifers, rivers, and lakes circulating water continuously through the planet.',
        children: [
          ['water-cycle', 'concept', 'Water cycle', 'Evaporation, plant transpiration, condensation, rainfall, and runoff continually recycle finite planetary water.'],
          ['freshwater-reserves', 'note', 'Freshwater distribution', 'Less than 3% of Earth water is fresh, and most of that sits frozen in polar ice sheets and deep underground aquifers.'],
          ['ocean-currents', 'concept', 'Thermohaline circulation', 'Density-driven ocean currents transport heat across hemispheres and help regulate regional coastal climates.'],
          ['q-lake-fraction', 'question', 'What share of lake water is in North America?', 'Check exact freshwater percentages stored across the Great Lakes versus Lake Baikal and African Rift lakes.'],
        ],
      },
      {
        id: 'node-earth-geology',
        title: 'Geology & Crust',
        content:
          'Plate tectonics, volcanoes, rock formation, and slow soil creation providing minerals and landforms over deep time.',
        children: [
          ['plate-tectonics', 'concept', 'Plate tectonics', 'Slowly shifting crustal plates build mountain ranges, open ocean basins, and drive earthquakes and volcanoes.'],
          ['erosion-soil', 'note', 'Weathering into soil', 'Rain, wind, roots, and freeze-thaw cycles gradually break solid rock down into mineral soil particles.'],
          ['src-nasa-earth', 'source', 'Earth Observatory Notes', 'Sample reference entry for satellite imagery and global carbon/water cycle explainers.', {
            url: 'https://earthobservatory.nasa.gov/',
            creator: 'NASA Earth Observatory',
            publicationInfo: 'Public Science Resource',
            sourceKind: 'website',
            personalNotes: 'Excellent visual references for snowpack, algae, and wildfire smoke.',
          }],
        ],
      },
    ],
  },
];

/**
 * Rich cross-topic relationships demonstrating how separate branches weave
 * together across the entire Personal Knowledge Brain.
 *
 * Format: [sourceId, targetId, relationshipType, note]
 */
export const SAMPLE_CROSS_LINKS = [
  // Trees <-> Environment <-> Earth
  ['node-trees-leaves', 'node-trees-photosynthesis', 'explains', 'Leaves house the chlorophyll sites that carry out photosynthesis.'],
  ['node-trees-roots', 'node-trees-soil-chemistry', 'depends_on', 'Healthy root growth requires aerated soil structure and balanced pH.'],
  ['node-trees-photosynthesis', 'node-trees-carbon-absorption', 'leads_to', 'Captured sugars build woody biomass that locks carbon away.'],
  ['node-trees-carbon-absorption', 'node-earth-carbon-cycle', 'contributes_to', 'Forest growth pulls CO₂ from the atmosphere into living biomass.'],
  ['node-trees-deforestation', 'node-environment-climate-change', 'contributes_to', 'Clearing forests releases stored carbon and reduces future uptake.'],
  ['node-trees-reforestation', 'node-trees-deforestation', 'contrasts_with', 'Natural forest regeneration rebuilds canopy cover and soil structure over time.'],
  ['node-trees-transpiration', 'node-earth-water-cycle', 'supports', 'Moisture released from canopies feeds atmospheric humidity and local rain.'],
  ['node-trees-idea-shade-corridor', 'node-environment-urban-heat', 'contrasts_with', 'Shaded tree corridors counter the trapped heat of bare asphalt streets.'],
  ['node-trees-urban-canopy', 'node-trees-idea-shade-corridor', 'related_to', 'Street-level soil volume determines whether shade corridors actually mature.'],
  ['node-trees-mycorrhizae', 'node-science-feedback-loops', 'example_of', 'Nutrient exchange creates stabilizing resilience inside healthy forests.'],
  ['node-trees-bark-protection', 'node-usa-wildfire-mgmt', 'related_to', 'Thick fire-adapted bark helps mature trees survive low-intensity ground burns.'],
  ['node-trees-src-usda', 'node-trees-photosynthesis', 'supports', 'Educational overview documenting light-to-sugar conversion.'],

  // Environment <-> Energy <-> Science
  ['node-environment-climate-change', 'node-earth-greenhouse-effect', 'depends_on', 'Warming occurs as rising greenhouse gases alter radiative balance.'],
  ['node-environment-urban-heat', 'node-infrastructure-sponge-cities', 'leads_to', 'Hotter cities adopt green streets, shade, and reflective roofs.'],
  ['node-environment-wetlands', 'node-infrastructure-stormwater-mgmt', 'supports', 'Intact wetlands buffer flood surges naturally alongside engineered drains.'],
  ['node-environment-air-particulates', 'node-transportation-vehicle-emissions', 'causes', 'Combustion traffic contributes directly to fine urban particulates.'],
  ['node-environment-src-ipcc', 'node-environment-climate-change', 'supports', 'Synthesis reports summarize evidence and mitigation pathways.'],
  ['node-science-cell-energy', 'node-trees-photosynthesis', 'contrasts_with', 'Respiration breaks down glucose for energy, reversing photosynthesis chemistry.'],
  ['node-science-thermodynamics', 'node-energy-heat-pumps', 'explains', 'Heat transfer physics enables moving heat at over 100% electrical efficiency.'],
  ['node-science-electromagnetism', 'node-energy-wind-power', 'explains', 'Rotating turbine magnets induce alternating current in generator coils.'],
  ['node-science-aerodynamics', 'node-transportation-high-speed-rail', 'explains', 'Streamlined nose shapes curb drag and noise at high cruising speeds.'],
  ['node-science-lithium-chemistry', 'node-energy-grid-batteries', 'supports', 'Safer, cobalt-free cell chemistries improve stationary storage economics.'],
  ['node-science-low-carbon-cement', 'node-infrastructure-mass-timber', 'contrasts_with', 'Low-carbon concrete and mass timber offer distinct paths to greener structures.'],
  ['node-science-green-steel', 'node-infra-built', 'related_to', 'Bridges rely on structural steel, where lower-carbon production cuts embodied CO₂.'],
  ['node-science-uncertainty-ranges', 'node-technology-q-data-bias', 'supports', 'Clear uncertainty intervals prevent overconfident presentation of guesses.'],
  ['node-science-biomimicry', 'node-trees-canopy-layers', 'related_to', 'Natural structures frequently inspire efficient ventilation and shading designs.'],

  // Technology <-> Science <-> Energy <-> Infrastructure
  ['node-technology-remote-sensing', 'node-trees-deforestation', 'supports', 'Satellite imagery detects illegal clearing and canopy loss across vast regions.'],
  ['node-technology-lidar-mapping', 'node-geography-gis-layers', 'contributes_to', 'Elevation and canopy point clouds enrich spatial planning maps.'],
  ['node-technology-grid-optimization', 'node-energy-solar-pv', 'supports', 'Smart demand shifting helps absorb midday solar surpluses cleanly.'],
  ['node-technology-smart-sensors', 'node-environment-air-particulates', 'supports', 'Distributed street sensors reveal localized pollution spikes in real time.'],
  ['node-technology-weather-ml', 'node-earth-jet-stream', 'related_to', 'Data-driven models refine medium-range storm and jet stream forecasts.'],
  ['node-technology-local-first', 'node-technology-indexeddb-notes', 'depends_on', 'Offline web apps rely on durable local storage inside the browser.'],
  ['node-technology-graph-structures', 'node-technology-idea-personal-rag', 'supports', 'Typed links let personal notes reveal cross-subject connections cleanly.'],
  ['node-technology-q-data-bias', 'node-technology-idea-personal-rag', 'related_to', 'Clear uncertainty labels keep suggestions separate from verified facts.'],

  // Energy <-> Transportation <-> Infrastructure
  ['node-energy-hvdc', 'node-usa-three-grids', 'supports', 'Long-distance DC links allow regions to trade renewable generation.'],
  ['node-energy-grid-batteries', 'node-energy-solar-pv', 'supports', 'Storage bridges sunny afternoon peaks into evening electricity demand.'],
  ['node-energy-hydroelectricity', 'node-canada-hydro-provinces', 'example_of', 'Canadian hydro dams demonstrate flexible dispatchable low-carbon power.'],
  ['node-energy-heat-pumps', 'node-energy-passive-house', 'related_to', 'Tight building envelopes allow smaller, quieter heat pump installations.'],
  ['node-energy-geothermal', 'node-infrastructure-urban-planning', 'related_to', 'Neighborhood thermal loops are simplest to plan during new district builds.'],
  ['node-transportation-rail-electrification', 'node-energy-hvdc', 'related_to', 'Electrified corridors draw clean power directly from regional grids.'],
  ['node-transportation-ev-efficiency', 'node-science-lithium-chemistry', 'depends_on', 'Battery energy density and cycle life shape practical EV range and cost.'],
  ['node-transportation-ebike-efficiency', 'node-infrastructure-complete-streets', 'depends_on', 'Safe protected lanes let compact electric bikes replace short car trips.'],
  ['node-transportation-bike-parking', 'node-transportation-metro-capacity', 'supports', 'Station bicycle hubs widen the effective catchment area around rapid rail.'],
  ['node-transportation-vehicle-emissions', 'node-environment-climate-change', 'contributes_to', 'Fossil-fueled road travel adds persistent carbon dioxide to the air.'],
  ['node-transportation-metro-capacity', 'node-infrastructure-urban-planning', 'supports', 'High-capacity rail lets dense neighborhoods thrive without gridlock.'],
  ['node-transportation-q-rail-vs-air', 'node-transportation-high-speed-rail', 'related_to', 'Door-to-door timing determines when rail replaces short flights.'],
  ['node-transportation-charging-corridors', 'node-energy-grid-batteries', 'related_to', 'Buffered highway chargers reduce peak stress on local distribution lines.'],
  ['node-infrastructure-complete-streets', 'node-trees-idea-shade-corridor', 'supports', 'Shaded, safe sidewalks make walking and cycling appealing in summer.'],
  ['node-infrastructure-mass-timber', 'node-trees-carbon-absorption', 'related_to', 'Long-lived timber buildings keep harvested forest carbon stored for decades.'],
  ['node-infrastructure-sponge-cities', 'node-earth-water-cycle', 'related_to', 'Urban permeability mimics natural infiltration and slows stormwater runoff.'],

  // Canada <-> USA <-> Geography <-> Earth
  ['node-canada', 'node-usa', 'related_to', 'Close neighbors sharing watersheds, ecosystems, power ties, and rail links.'],
  ['node-canada-boreal-sink', 'node-trees-carbon-absorption', 'supports', 'Canada vast boreal belt is one of the planet major forest carbon sinks.'],
  ['node-canada-great-lakes', 'node-earth-freshwater-reserves', 'contributes_to', 'The Great Lakes contain a large share of Earth liquid surface freshwater.'],
  ['node-canada-great-lakes', 'node-usa', 'related_to', 'Shared international watershed bordered by Ontario and eight U.S. states.'],
  ['node-canada-permafrost-thaw', 'node-infrastructure-thermal-resilience', 'causes', 'Thawing ground shifts foundations and damages northern roads and pipelines.'],
  ['node-canada-permafrost-thaw', 'node-environment-climate-change', 'leads_to', 'Melting organic soils risk releasing extra methane and CO₂ feedback gases.'],
  ['node-canada-q-rail-corridor', 'node-transportation-high-speed-rail', 'example_of', 'Dense Windsor–Quebec City travel matches ideal mid-range rail distances.'],
  ['node-usa-pnw-forests', 'node-trees-old-growth', 'example_of', 'Coastal temperate rainforests preserve massive old-growth biomass.'],
  ['node-usa-continental-divide', 'node-geography-rain-shadows', 'related_to', 'High mountain chains simultaneously divide watersheds and reshape rainfall.'],
  ['node-usa-wildfire-mgmt', 'node-environment-air-particulates', 'causes', 'Large wildfire plumes carry dangerous smoke hundreds of kilometers downwind.'],
  ['node-usa-northeast-corridor', 'node-transportation-rail-electrification', 'example_of', 'America busiest electrified passenger rail spine between major cities.'],
  ['node-usa-redwoods', 'node-earth-water-cycle', 'depends_on', 'Coastal fog condensation sustains giant redwoods through dry summers.'],
  ['node-geography-map-projections', 'node-geography-gis-layers', 'supports', 'Choosing accurate projections prevents measurement errors in spatial tools.'],
  ['node-geography-port-cities', 'node-transportation-container-ports', 'related_to', 'Ocean freight routes anchor port infrastructure and inland rail transfer hubs.'],
  ['node-geography-river-deltas', 'node-infrastructure-stormwater-mgmt', 'related_to', 'Low-lying coastal deltas require combined green and engineered flood protection.'],
  ['node-geography-coastal-moderation', 'node-earth-ocean-currents', 'depends_on', 'Warm and cold ocean currents moderate nearby coastal temperatures.'],
  ['node-earth-ocean-currents', 'node-geography-biome-bands', 'explains', 'Heat moved by ocean currents explains why coastal climates differ at equal latitude.'],
  ['node-earth-plate-tectonics', 'node-geo-landforms', 'causes', 'Slow crustal collision raises mountain ranges and shapes river drainage.'],
  ['node-earth-erosion-soil', 'node-trees-soil-chemistry', 'leads_to', 'Weathered rock minerals blend with organic litter to form living forest soil.'],
  ['node-earth-q-lake-fraction', 'node-canada-great-lakes', 'related_to', 'Investigates North American freshwater share centered on the Great Lakes.'],
  ['node-earth-src-nasa-earth', 'node-technology-remote-sensing', 'supports', 'Public satellite imagery underpins global tracking of ice, smoke, and forests.'],
];
