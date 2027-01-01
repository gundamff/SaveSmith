import tree from '../data/tree.json'

export type TreeNodeKind = 'aircraft' | 'parts'

export interface AircraftTreeNode {
  nodeId: number
  kind: TreeNodeKind
  referenceId: number
  src: readonly number[]
}

type TreeJson = {
  nodes: AircraftTreeNode[]
}

const data = tree as TreeJson

export const TREE_NODES: readonly AircraftTreeNode[] = data.nodes

export const TREE_REFERENCE_IDS: readonly number[] = TREE_NODES.map((n) => n.referenceId)

export const TREE_PART_IDS: readonly number[] = TREE_NODES.filter((n) => n.kind === 'parts').map(
  (n) => n.referenceId
)

const byNodeId = new Map(TREE_NODES.map((n) => [n.nodeId, n]))
const byReferenceId = new Map(TREE_NODES.map((n) => [n.referenceId, n]))

/** Walk SrcReferenceNodeIDs. Save lists store referenceId, not the table NodeID. */
export function ancestorTreeNodes(referenceId: number): AircraftTreeNode[] {
  const start = byReferenceId.get(referenceId >>> 0)
  if (!start) return []
  const seen = new Set<number>()
  const out: AircraftTreeNode[] = []
  const stack = [...start.src]
  while (stack.length > 0) {
    const nodeId = stack.pop()!
    if (seen.has(nodeId)) continue
    seen.add(nodeId)
    const node = byNodeId.get(nodeId)
    if (!node) continue
    out.push(node)
    stack.push(...node.src)
  }
  return out
}
