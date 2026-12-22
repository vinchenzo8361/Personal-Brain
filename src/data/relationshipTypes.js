/**
 * Meaningful relationship types for connections between knowledge nodes.
 *
 * Connections do not use thickness or brightness to represent strength.
 * Meaning comes from the selected relationship type and optional note.
 */

export const RELATIONSHIP_TYPES = {
  part_of: {
    id: 'part_of',
    label: 'Part of',
    description: 'Indicates that one item belongs inside a broader topic, system, or structure.',
    example: 'Roots -> Part of -> Trees',
  },
  related_to: {
    id: 'related_to',
    label: 'Related to',
    description: 'General meaningful link when two ideas connect without a stricter causal rule.',
    example: 'Canada -> Related to -> USA',
  },
  causes: {
    id: 'causes',
    label: 'Causes',
    description: 'One phenomenon directly brings about another.',
    example: 'Deforestation -> Causes -> Habitat loss',
  },
  contributes_to: {
    id: 'contributes_to',
    label: 'Contributes to',
    description: 'Plays a partial role in producing or shaping another outcome.',
    example: 'Carbon absorption -> Contributes to -> Carbon cycle',
  },
  depends_on: {
    id: 'depends_on',
    label: 'Depends on',
    description: 'Requires another item, condition, or process to function.',
    example: 'Roots -> Depends on -> Soil & Nutrients',
  },
  contrasts_with: {
    id: 'contrasts_with',
    label: 'Contrasts with',
    description: 'Differs significantly from or offers an opposing perspective to another item.',
    example: 'Urban heat islands -> Contrasts with -> Forest canopy cooling',
  },
  example_of: {
    id: 'example_of',
    label: 'Example of',
    description: 'A concrete instance illustrating a broader category or concept.',
    example: 'Pacific Northwest forests -> Example of -> Trees',
  },
  leads_to: {
    id: 'leads_to',
    label: 'Leads to',
    description: 'Follows naturally as a next step, stage, or downstream outcome.',
    example: 'Photosynthesis -> Leads to -> Carbon absorption',
  },
  supports: {
    id: 'supports',
    label: 'Supports',
    description: 'Provides evidence, stability, or backing for an idea, claim, or process.',
    example: 'USDA Forest Service -> Supports -> Tree growth',
  },
  explains: {
    id: 'explains',
    label: 'Explains',
    description: 'Helps clarify how or why another concept works.',
    example: 'Leaves -> Explains -> Photosynthesis',
  },
};

export const RELATIONSHIP_TYPE_LIST = Object.values(RELATIONSHIP_TYPES);

export function getRelationshipMeta(type) {
  return RELATIONSHIP_TYPES[type] || RELATIONSHIP_TYPES.related_to;
}
