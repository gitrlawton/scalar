/**
 * Sorts schema properties based on configuration
 *
 * Behavior:
 * - orderBy='alpha' + requiredFirst=true: Required (alphabetically), then optional (alphabetically)
 * - orderBy='alpha' + requiredFirst=false: All properties alphabetically
 * - orderBy='preserve' + requiredFirst=true: Required (original order), then optional (original order)
 * - orderBy='preserve' + requiredFirst=false: All properties in original order
 *
 * @param properties - The properties object from the schema
 * @param required - Array of required property names
 * @param orderBy - Sorting strategy: 'alpha' or 'preserve'
 * @param requiredFirst - Whether to show required properties first
 * @returns Sorted array of property keys
 */
export function sortSchemaProperties(
  properties: Record<string, any>,
  required: string[] | undefined,
  orderBy: 'alpha' | 'preserve' = 'alpha',
  requiredFirst: boolean = true,
): string[] {
  const keys = Object.keys(properties)

  // If preserve order and not grouping by required, return as-is
  if (orderBy === 'preserve' && !requiredFirst) {
    return keys
  }

  // If just alphabetical without grouping by required
  if (orderBy === 'alpha' && !requiredFirst) {
    return [...keys].sort((a, b) => a.localeCompare(b))
  }

  // Group by required status
  const requiredSet = new Set(required || [])
  const requiredKeys = keys.filter((key) => requiredSet.has(key))
  const optionalKeys = keys.filter((key) => !requiredSet.has(key))

  // Sort each group if needed
  if (orderBy === 'alpha') {
    requiredKeys.sort((a, b) => a.localeCompare(b))
    optionalKeys.sort((a, b) => a.localeCompare(b))
  }
  // If orderBy === 'preserve', the arrays already maintain original order

  // Return required first, then optional
  return [...requiredKeys, ...optionalKeys]
}

