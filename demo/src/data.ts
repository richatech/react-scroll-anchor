export type OrderStatus = 'Shipped' | 'Pending' | 'Delivered' | 'Cancelled'

export interface OrderItem {
  id: number
  title: string
  subtitle: string
  description: string
  tags: string[]
  status: OrderStatus
  date: string
  hasImage: boolean
  customerName: string
}

const statuses: readonly OrderStatus[] = ['Shipped', 'Pending', 'Delivered', 'Cancelled']

const firstNames = [
  'Avery', 'Benjamin', 'Charlotte', 'Daniel', 'Elena', 'Felix', 'Grace', 'Henry',
  'Isabella', 'Jack', 'Katherine', 'Liam', 'Maya', 'Noah', 'Olivia', 'Peter',
  'Quinn', 'Ruby', 'Samuel', 'Tara', 'Ulysses', 'Victoria', 'William', 'Ximena',
  'Yasmin', 'Zachary', 'Amelia', 'Caleb', 'Diana', 'Ethan',
] as const

const lastNames = [
  'Anderson', 'Brown', 'Clark', 'Davis', 'Evans', 'Foster', 'Garcia', 'Harris',
  'Irwin', 'Johnson', 'King', 'Lewis', 'Mitchell', 'Nelson', 'Owens', 'Patel',
  'Quinn', 'Rivera', 'Smith', 'Taylor', 'Underwood', 'Vega', 'Walker', 'Xu',
  'Young', 'Zimmerman', 'Adams', 'Baker', 'Cooper', 'Diaz',
] as const

function formatOrderDate(id: number): string {
  const start = Date.UTC(2024, 0, 1)
  const date = new Date(start + Math.floor(id * 0.07) * 24 * 60 * 60 * 1000)
  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return formatter.format(date)
}

export function generateItems(count: number): OrderItem[] {
  return Array.from({ length: count }, (_, index) => {
    const id = index + 1
    const status = statuses[(id * 3 + Math.floor(id / 4)) % statuses.length]
    const customerName = `${firstNames[(id * 7) % firstNames.length]} ${lastNames[(id * 11) % lastNames.length]}`
    const itemCount = (id * 29) % 6 + 1

    return {
      id,
      title: `Order #${id}`,
      subtitle: `${customerName} · ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`,
      description: id % 3 === 0
        ? `Priority fulfillment batch ${((id * 5) % 31) + 1} with a scheduled carrier handoff.`
        : '',
      tags: id % 5 === 0
        ? [`Route ${((id * 11) % 18) + 1}`, id % 10 === 0 ? 'Express' : 'Standard']
        : [],
      status,
      date: formatOrderDate(id),
      hasImage: id % 7 === 0,
      customerName,
    }
  })
}

export function imageDelayForId(id: number): number {
  return 300 + ((id * 313) % 1201)
}

export function initialsForName(customerName: string): string {
  const names = customerName.trim().split(/\s+/)
  return names.slice(0, 2).map((name) => name[0]?.toUpperCase() ?? '').join('')
}
