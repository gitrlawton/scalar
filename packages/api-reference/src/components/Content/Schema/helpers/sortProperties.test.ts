import { describe, expect, it } from 'vitest'

import { sortSchemaProperties } from './sortProperties'

describe('sortSchemaProperties', () => {
  const properties = {
    zebra: { type: 'string' },
    beta: { type: 'string' },
    alpha: { type: 'string' },
    gamma: { type: 'string' },
  }
  const required = ['zebra', 'gamma']

  describe('orderBy="alpha" (default) and requiredFirst=true (default)', () => {
    it('should show required properties alphabetically, then optional properties alphabetically', () => {
      const result = sortSchemaProperties(properties, required, 'alpha', true)
      expect(result).toEqual(['gamma', 'zebra', 'alpha', 'beta'])
    })

    it('should work with defaults', () => {
      const result = sortSchemaProperties(properties, required)
      expect(result).toEqual(['gamma', 'zebra', 'alpha', 'beta'])
    })
  })

  describe('orderBy="alpha" and requiredFirst=false', () => {
    it('should show all properties alphabetically regardless of required status', () => {
      const result = sortSchemaProperties(properties, required, 'alpha', false)
      expect(result).toEqual(['alpha', 'beta', 'gamma', 'zebra'])
    })
  })

  describe('orderBy="preserve" and requiredFirst=true', () => {
    it('should show required properties in original order, then optional in original order', () => {
      const result = sortSchemaProperties(properties, required, 'preserve', true)
      expect(result).toEqual(['zebra', 'gamma', 'beta', 'alpha'])
    })
  })

  describe('orderBy="preserve" and requiredFirst=false', () => {
    it('should show all properties in their original order', () => {
      const result = sortSchemaProperties(
        properties,
        required,
        'preserve',
        false,
      )
      expect(result).toEqual(['zebra', 'beta', 'alpha', 'gamma'])
    })
  })

  describe('edge cases', () => {
    it('should handle no required properties', () => {
      const result = sortSchemaProperties(properties, undefined, 'alpha', true)
      expect(result).toEqual(['alpha', 'beta', 'gamma', 'zebra'])
    })

    it('should handle empty properties', () => {
      const result = sortSchemaProperties({}, required, 'alpha', true)
      expect(result).toEqual([])
    })

    it('should handle all properties being required', () => {
      const allRequired = ['zebra', 'beta', 'alpha', 'gamma']
      const result = sortSchemaProperties(
        properties,
        allRequired,
        'alpha',
        true,
      )
      expect(result).toEqual(['alpha', 'beta', 'gamma', 'zebra'])
    })

    it('should handle required properties not in the properties object', () => {
      const result = sortSchemaProperties(
        properties,
        ['nonexistent'],
        'alpha',
        true,
      )
      expect(result).toEqual(['alpha', 'beta', 'gamma', 'zebra'])
    })
  })
})

