import { describe, it, expect } from 'vitest'
import { assertSupportedJsonSchema } from '@deepseek-ai/dsh-tools'
import { extractVariantKnobs, buildAutoCases, readComponentSignature, VARIANT_GALLERY_PARAMETERS } from '../src/variant-gallery.ts'

const SOURCE = `
export default function SlotLab({
  title = "Slot lab",
  tone = "warm",
  icon,
  flag = false,
}: {
  title?: string;
  tone?: "warm" | "cool";
  icon?: JSX.Element;
  flag?: boolean;
  style?: Record<string, string | number>;
}) {
  return <div>{title}</div>;
}
`

describe('paper_variant_gallery — knobs from a component prop type', () => {
  it('reads the component name and the enum/boolean knobs', () => {
    expect(readComponentSignature(SOURCE).name).toBe('SlotLab')
    const knobs = extractVariantKnobs(SOURCE)
    expect(knobs.map(k => k.name)).toEqual(['tone', 'flag'])
    expect(knobs[0].options).toEqual(['warm', 'cool'])
    expect(knobs[1].options).toEqual([true, false])
  })

  it('builds default + one-knob-at-a-time cases and honours maxCases', () => {
    const auto = buildAutoCases(extractVariantKnobs(SOURCE), 3)
    expect(auto.truncated).toBe(true)
    expect(auto.cases).toEqual([
      { label: 'Default (no props)', props: {} },
      { label: 'tone = "warm"', props: { tone: 'warm' } },
      { label: 'tone = "cool"', props: { tone: 'cool' } },
    ])
  })

  it('skips slots and component types, and copes with no props', () => {
    expect(extractVariantKnobs('export default function X() { return <div/> }')).toEqual([])
    expect(extractVariantKnobs('export default function X({ child }: { child?: JSX.Element }) { return <div/> }')).toEqual([])
  })

  it('parameters satisfy the enforced DSH JSON schema subset', () => {
    expect(() => assertSupportedJsonSchema(VARIANT_GALLERY_PARAMETERS)).not.toThrow()
  })
})
