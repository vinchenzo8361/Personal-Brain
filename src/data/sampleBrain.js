import {
  DEFAULT_BRAIN_CELL_ID,
  createBrainCell,
  createConnection,
  createNode,
} from '../models/factories.js';

/**
 * Starter sample brain (Part A preview dataset — transitions cleanly to
 * IndexedDB in Part B).
 *
 * All items carry `isSample: true` so the user can edit them freely or clear
 * the sample brain once persistence arrives.
 */

const SAMPLE_TIMESTAMP = '2026-12-22T12:00:00.000Z';

export function buildSampleBrain() {
  const brainCells = [
    createBrainCell({
      id: DEFAULT_BRAIN_CELL_ID,
      name: 'Personal Brain',
      centerX: 0,
      centerY: 0,
      createdAt: SAMPLE_TIMESTAMP,
    }),
  ];

  const nodes = [
    // Permanent central node (always pinned at 0, 0)
    createNode({
      id: 'node-central',
      type: 'central',
      title: 'Personal Brain',
      content:
        'The permanent center of your external knowledge network. Every topic, idea, question, and source branches outward from here.',
      position: { x: 0, y: 0, locked: true },
      isSample: false,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),

    // =========================================================================
    // TOPIC 1: Trees (upper-left organic branch)
    // =========================================================================
    createNode({
      id: 'node-trees',
      type: 'topic',
      title: 'Trees',
      content:
        'Long-lived woody plants that form the structural backbone of forests, absorb carbon, anchor soil, and support biodiversity.',
      parentTopicId: 'node-central',
      position: { x: -245, y: -135, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-roots',
      type: 'subtopic',
      title: 'Roots',
      content:
        'Anchor the tree underground while absorbing water and dissolved minerals from the surrounding soil.',
      parentTopicId: 'node-trees',
      position: { x: -410, y: -120, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-soil',
      type: 'concept',
      title: 'Soil & Nutrients',
      content:
        'Living mixture of minerals, organic matter, fungi, and microbes that supplies nutrients and water to tree roots.',
      parentTopicId: 'node-roots',
      position: { x: -535, y: -55, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-q-roots',
      type: 'question',
      title: 'How do roots communicate?',
      content:
        'Investigate mycorrhizal fungal networks and whether trees exchange chemical signals or nutrients underground.',
      parentTopicId: 'node-roots',
      position: { x: -540, y: -195, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-leaves',
      type: 'subtopic',
      title: 'Leaves',
      content:
        'Primary solar panels of a tree. Leaf pigments capture light energy and regulate water vapor exchange through stomata.',
      parentTopicId: 'node-trees',
      position: { x: -340, y: -295, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-photosynthesis',
      type: 'concept',
      title: 'Photosynthesis',
      content:
        'Converts sunlight, water, and carbon dioxide into sugars for energy while releasing oxygen into the air.',
      parentTopicId: 'node-leaves',
      position: { x: -215, y: -385, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-carbon-absorption',
      type: 'concept',
      title: 'Carbon absorption',
      content:
        'As trees grow, they lock carbon captured through photosynthesis inside trunks, branches, roots, and forest soils.',
      parentTopicId: 'node-trees',
      position: { x: -120, y: -255, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-tree-growth',
      type: 'note',
      title: 'Annual growth rings',
      content:
        'Trees add a new layer of wood each growing season, recording rainfall and temperature patterns over decades.',
      parentTopicId: 'node-trees',
      position: { x: -455, y: -335, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-idea-shade',
      type: 'idea',
      title: 'Urban shade corridors',
      content:
        'Personal idea: map how connected lines of street trees reduce summer heat compared with isolated park trees.',
      parentTopicId: 'node-trees',
      position: { x: -135, y: -115, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-src-usda',
      type: 'source',
      title: 'USDA Forest Service — Tree Basics',
      content: 'Overview reference on tree anatomy, photosynthesis, and forest carbon storage.',
      parentTopicId: 'node-leaves',
      sourceMeta: {
        url: 'https://www.fs.usda.gov/',
        creator: 'USDA Forest Service',
        publicationInfo: 'Educational Reference',
        sourceKind: 'website',
        personalNotes: 'Good starting point for verifying growth and canopy facts.',
      },
      position: { x: -345, y: -445, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),

    // =========================================================================
    // TOPIC 2: Earth (lower-left organic branch)
    // =========================================================================
    createNode({
      id: 'node-earth',
      type: 'topic',
      title: 'Earth',
      content:
        'Interconnected planetary systems—atmosphere, oceans, land, and living ecosystems—that make life possible.',
      parentTopicId: 'node-central',
      position: { x: -225, y: 170, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-atmosphere',
      type: 'subtopic',
      title: 'Atmosphere & Climate',
      content:
        'Layers of gases surrounding Earth that moderate temperature, drive weather, and shield the surface from radiation.',
      parentTopicId: 'node-earth',
      position: { x: -395, y: 190, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-carbon-cycle',
      type: 'concept',
      title: 'Carbon cycle',
      content:
        'Continuous movement of carbon between the atmosphere, oceans, soils, rocks, and living organisms.',
      parentTopicId: 'node-atmosphere',
      position: { x: -495, y: 105, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-greenhouse',
      type: 'note',
      title: 'Greenhouse effect',
      content:
        'Heat-trapping gases keep Earth habitable, though rising concentrations alter long-term global temperatures.',
      parentTopicId: 'node-atmosphere',
      position: { x: -510, y: 295, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-water-cycle',
      type: 'subtopic',
      title: 'Water Cycle',
      content:
        'Movement of water via evaporation, transpiration, condensation, precipitation, and runoff across Earth.',
      parentTopicId: 'node-earth',
      position: { x: -195, y: 335, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-freshwater',
      type: 'concept',
      title: 'Freshwater reserves',
      content:
        'Only a small fraction of Earth water is freshwater, held mostly in glaciers, groundwater, and large lakes.',
      parentTopicId: 'node-water-cycle',
      position: { x: -95, y: 445, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-q-water',
      type: 'question',
      title: 'How much freshwater is in lakes?',
      content:
        'Check what percentage of liquid surface freshwater is held inside the Great Lakes alone.',
      parentTopicId: 'node-water-cycle',
      position: { x: -315, y: 445, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),

    // =========================================================================
    // TOPIC 3: Canada (upper-right organic branch)
    // =========================================================================
    createNode({
      id: 'node-canada',
      type: 'topic',
      title: 'Canada',
      content:
        'Second-largest country by land area, known for vast boreal forests, lakes, Arctic coastlines, and diverse provinces.',
      parentTopicId: 'node-central',
      position: { x: 250, y: -135, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-boreal',
      type: 'subtopic',
      title: 'Boreal Forest',
      content:
        'Massive northern forest belt stretching across Canada that stores huge amounts of carbon in trees and peatlands.',
      parentTopicId: 'node-canada',
      position: { x: 355, y: -285, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-ca-regions',
      type: 'subtopic',
      title: 'Provinces & Territories',
      content:
        'Canada consists of ten provinces and three territories spanning Atlantic, Shield, Prairie, Mountain, and Arctic landscapes.',
      parentTopicId: 'node-canada',
      position: { x: 430, y: -115, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-great-lakes',
      type: 'concept',
      title: 'Great Lakes Basin',
      content:
        'Interconnected freshwater lakes bordering Ontario and eight U.S. states, supporting millions of people and ecosystems.',
      parentTopicId: 'node-ca-regions',
      position: { x: 495, y: 15, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-src-nrcan',
      type: 'source',
      title: 'Natural Resources Canada — Forests',
      content: 'Official overview of Canada forests, boreal ecosystems, and land facts.',
      parentTopicId: 'node-boreal',
      sourceMeta: {
        url: 'https://natural-resources.canada.ca/',
        creator: 'Natural Resources Canada',
        publicationInfo: 'Government Reference',
        sourceKind: 'website',
        personalNotes: 'Use for verifying boreal forest area and carbon balance.',
      },
      position: { x: 495, y: -335, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),

    // =========================================================================
    // TOPIC 4: USA (lower-right organic branch)
    // =========================================================================
    createNode({
      id: 'node-usa',
      type: 'topic',
      title: 'USA',
      content:
        'Diverse North American country spanning coasts, plains, deserts, mountain ranges, and temperate rainforests.',
      parentTopicId: 'node-central',
      position: { x: 245, y: 170, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-us-parks',
      type: 'subtopic',
      title: 'Geography & Parks',
      content:
        'Protected landscapes and distinct geographic regions, from the Appalachian range to the Rockies and Pacific coast.',
      parentTopicId: 'node-usa',
      position: { x: 415, y: 205, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-pnw',
      type: 'note',
      title: 'Pacific Northwest forests',
      content:
        'Coastal temperate rainforests characterized by heavy rainfall, towering evergreens, and dense moss layers.',
      parentTopicId: 'node-us-parks',
      position: { x: 490, y: 330, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createNode({
      id: 'node-continental-divide',
      type: 'concept',
      title: 'Continental Divide',
      content:
        'High mountain ridge directing river runoff toward either the Pacific Ocean or the Atlantic and Arctic basins.',
      parentTopicId: 'node-usa',
      position: { x: 220, y: 345, locked: false },
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
  ];

  // Build structural parent-branch connections cleanly from parentTopicId
  const structuralConnections = nodes
    .filter((node) => node.parentTopicId)
    .map((node) =>
      createConnection({
        id: `conn-parent-${node.id}`,
        sourceId: node.id,
        targetId: node.parentTopicId,
        relationshipType: 'part_of',
        note: '',
        origin: 'manual',
        isSample: node.isSample,
        createdAt: SAMPLE_TIMESTAMP,
        updatedAt: SAMPLE_TIMESTAMP,
      })
    );

  // Meaningful cross-branch & conceptual connections demonstrating the brain network
  const crossConnections = [
    createConnection({
      id: 'conn-leaves-photo',
      sourceId: 'node-leaves',
      targetId: 'node-photosynthesis',
      relationshipType: 'explains',
      note: 'Leaves contain the chlorophyll sites where photosynthesis takes place.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-roots-soil',
      sourceId: 'node-roots',
      targetId: 'node-soil',
      relationshipType: 'depends_on',
      note: 'Roots need healthy soil structure for water, oxygen, and minerals.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-photo-carbon',
      sourceId: 'node-photosynthesis',
      targetId: 'node-carbon-absorption',
      relationshipType: 'leads_to',
      note: 'Sugars created during photosynthesis are stored as woody biomass.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-carbon-cycle',
      sourceId: 'node-carbon-absorption',
      targetId: 'node-carbon-cycle',
      relationshipType: 'contributes_to',
      note: 'Forest growth moves carbon out of the atmosphere into long-lived biomass.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-boreal-carbon',
      sourceId: 'node-boreal',
      targetId: 'node-carbon-absorption',
      relationshipType: 'supports',
      note: 'Canada boreal forests act as a major global carbon sink.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-canada-usa',
      sourceId: 'node-canada',
      targetId: 'node-usa',
      relationshipType: 'related_to',
      note: 'Neighbors sharing ecosystems, watersheds, and the longest international land border.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-lakes-freshwater',
      sourceId: 'node-great-lakes',
      targetId: 'node-freshwater',
      relationshipType: 'contributes_to',
      note: 'The Great Lakes hold a substantial share of surface freshwater on Earth.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-lakes-usa',
      sourceId: 'node-great-lakes',
      targetId: 'node-usa',
      relationshipType: 'related_to',
      note: 'Shared watershed bordering Ontario and eight U.S. states.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-pnw-trees',
      sourceId: 'node-pnw',
      targetId: 'node-trees',
      relationshipType: 'example_of',
      note: 'Iconic example of temperate rainforest tree ecosystems.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-trees-water',
      sourceId: 'node-trees',
      targetId: 'node-water-cycle',
      relationshipType: 'supports',
      note: 'Trees slow runoff, recharge groundwater, and release water vapor.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-src-usda-photo',
      sourceId: 'node-src-usda',
      targetId: 'node-photosynthesis',
      relationshipType: 'supports',
      note: 'Reference material explaining light energy conversion in leaves.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-src-nrcan-boreal',
      sourceId: 'node-src-nrcan',
      targetId: 'node-boreal',
      relationshipType: 'supports',
      note: 'Reference source for boreal forest coverage and carbon data.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-atmosphere-greenhouse',
      sourceId: 'node-atmosphere',
      targetId: 'node-greenhouse',
      relationshipType: 'explains',
      note: 'Atmospheric composition governs how heat is retained near the surface.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-shade-greenhouse',
      sourceId: 'node-idea-shade',
      targetId: 'node-atmosphere',
      relationshipType: 'related_to',
      note: 'Connects local canopy cooling ideas to broader urban heat and climate questions.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
    createConnection({
      id: 'conn-q-water-lakes',
      sourceId: 'node-q-water',
      targetId: 'node-great-lakes',
      relationshipType: 'related_to',
      note: 'Open question pointing directly to the Great Lakes Basin concept.',
      isSample: true,
      createdAt: SAMPLE_TIMESTAMP,
      updatedAt: SAMPLE_TIMESTAMP,
    }),
  ];

  // Placeholder collections ready for Part B / Part D schema continuity
  const documents = [];
  const documentLinks = [];

  return {
    brainCells,
    nodes,
    connections: [...structuralConnections, ...crossConnections],
    documents,
    documentLinks,
  };
}
