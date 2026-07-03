import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  BrowserRouter,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { isSupabaseConfigured, supabase } from './lib/supabase'

const menuItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Products', path: '/products' },
  { label: 'Orders', path: '/orders' },
  { label: 'Warehouse', path: '/warehouse' },
  { label: 'Sorting', path: '/sorting' },
  { label: 'Pickup', path: '/pickup' },
  { label: 'Dispatch', path: '/dispatch' },
  { label: 'Leaders', path: '/leaders' },
  { label: 'Commissions', path: '/commissions' },
  { label: 'Analytics', path: '/analytics' },
]

type DashboardStats = {
  totalProducts: number
  totalOrders: number
  pendingOrders: number
  processingOrders: number
  readyPickupOrders: number
  completedOrders: number
  totalRevenue: number
  lowStockProducts: number
  totalLeaders: number
  totalCommissions: number
}

type RecentOrder = {
  id: string | number
  status: string | null
  total_amount: number | string | null
  created_at: string | null
}

type LowStockProduct = {
  name: string | null
  stock: number | null
}

type Product = {
  id: string
  name: string | null
  description: string | null
  price: number | string | null
  stock: number | null
  category: string | null
  image_url: string | null
  status: string | null
  created_at: string | null
}

type ProductFormState = {
  name: string
  description: string
  price: string
  stock: string
  category: string
  image_url: string
  status: string
}

type Warehouse = {
  id: string
  name: string | null
  address: string | null
  contact_name: string | null
  contact_phone: string | null
  status: string | null
  created_at: string | null
}

type WarehouseFormState = {
  name: string
  address: string
  contact_name: string
  contact_phone: string
  status: string
}

type WarehouseInventory = {
  id: string
  warehouse_id: string
  product_id: string
  quantity: number | null
  reserved_quantity: number | null
  warehouses: {
    id: string
    name: string | null
  } | null
  products: {
    id: string
    name: string | null
    category?: string | null
  } | null
}

type RawWarehouseInventory = Omit<
  WarehouseInventory,
  'warehouses' | 'products'
> & {
  warehouses:
    | WarehouseInventory['warehouses']
    | Array<NonNullable<WarehouseInventory['warehouses']>>
    | null
  products:
    | WarehouseInventory['products']
    | Array<NonNullable<WarehouseInventory['products']>>
    | null
}

type InventoryFormState = {
  warehouse_id: string
  product_id: string
  quantity: string
  reserved_quantity: string
}

type SortingItem = {
  id: string
  total_quantity: number | null
  sorted_quantity: number | null
  products: {
    id: string
    name: string | null
  } | null
}

type SortingBatch = {
  id: string
  batch_no: string | null
  warehouse_id: string | null
  status: string | null
  created_at: string | null
  warehouses: {
    id: string
    name: string | null
  } | null
  sorting_items: SortingItem[]
}

type RawSortingItem = Omit<SortingItem, 'products'> & {
  products:
    | SortingItem['products']
    | Array<NonNullable<SortingItem['products']>>
    | null
}

type RawSortingBatch = Omit<SortingBatch, 'warehouses' | 'sorting_items'> & {
  warehouses:
    | SortingBatch['warehouses']
    | Array<NonNullable<SortingBatch['warehouses']>>
    | null
  sorting_items: RawSortingItem[] | null
}

type SortingBatchFormState = {
  batch_no: string
  warehouse_id: string
  status: string
}

type SortingSourceOrderItem = {
  id: string
  product_id: string
  quantity: number | null
  products: {
    id: string
    name: string | null
  } | null
}

type SortingSourceOrder = {
  id: string
  warehouse_id: string | null
  status: string | null
  total_amount: number | string | null
  created_at: string | null
  order_items: SortingSourceOrderItem[]
}

type RawSortingSourceOrderItem = Omit<SortingSourceOrderItem, 'products'> & {
  products:
    | SortingSourceOrderItem['products']
    | Array<NonNullable<SortingSourceOrderItem['products']>>
    | null
}

type RawSortingSourceOrder = Omit<SortingSourceOrder, 'order_items'> & {
  order_items: RawSortingSourceOrderItem[] | null
}

type OrderItem = {
  id: string
  quantity: number | null
  price: number | string | null
  subtotal: number | string | null
  products: {
    id: string
    name: string | null
    price: number | string | null
  } | null
}

type Order = {
  id: string
  profile_id: string | null
  pickup_point_id: string | null
  warehouse_id: string | null
  status: string | null
  total_amount: number | string | null
  created_at: string | null
  profiles: {
    id: string
    display_name: string | null
    email: string | null
    phone: string | null
  } | null
  pickup_points: {
    id: string
    name: string | null
    address: string | null
  } | null
  warehouses: {
    id: string
    name: string | null
  } | null
  order_items: OrderItem[]
}

type RawOrderItem = Omit<OrderItem, 'products'> & {
  products:
    | OrderItem['products']
    | Array<NonNullable<OrderItem['products']>>
    | null
}

type RawOrder = Omit<
  Order,
  'profiles' | 'pickup_points' | 'warehouses' | 'order_items'
> & {
  profiles:
    | Order['profiles']
    | Array<NonNullable<Order['profiles']>>
    | null
  pickup_points:
    | Order['pickup_points']
    | Array<NonNullable<Order['pickup_points']>>
    | null
  warehouses:
    | Order['warehouses']
    | Array<NonNullable<Order['warehouses']>>
    | null
  order_items: RawOrderItem[] | null
}

type PickupPoint = {
  id: string
  name: string | null
  address: string | null
  warehouse_id: string | null
  status: string | null
  created_at: string | null
  warehouses: {
    id: string
    name: string | null
  } | null
}

type RawPickupPoint = Omit<PickupPoint, 'warehouses'> & {
  warehouses:
    | PickupPoint['warehouses']
    | Array<NonNullable<PickupPoint['warehouses']>>
    | null
}

type DeliveryRouteItem = {
  id: string
  route_id: string
  pickup_point_id: string
  sequence_no: number | null
  status: string | null
  pickup_points: {
    id: string
    name: string | null
    address: string | null
  } | null
}

type RawDeliveryRouteItem = Omit<DeliveryRouteItem, 'pickup_points'> & {
  pickup_points:
    | DeliveryRouteItem['pickup_points']
    | Array<NonNullable<DeliveryRouteItem['pickup_points']>>
    | null
}

type DeliveryRoute = {
  id: string
  warehouse_id: string | null
  route_name: string | null
  driver_name: string | null
  vehicle_no: string | null
  status: string | null
  dispatch_date: string | null
  created_at: string | null
  warehouses: {
    id: string
    name: string | null
  } | null
  delivery_route_items: DeliveryRouteItem[]
}

type RawDeliveryRoute = Omit<
  DeliveryRoute,
  'warehouses' | 'delivery_route_items'
> & {
  warehouses:
    | DeliveryRoute['warehouses']
    | Array<NonNullable<DeliveryRoute['warehouses']>>
    | null
  delivery_route_items: RawDeliveryRouteItem[] | null
}

type DeliveryRouteFormState = {
  warehouse_id: string
  route_name: string
  driver_name: string
  vehicle_no: string
  status: string
  dispatch_date: string
}

type DeliveryRouteItemFormState = {
  pickup_point_id: string
  sequence_no: string
  status: string
}

const emptyProductForm: ProductFormState = {
  name: '',
  description: '',
  price: '',
  stock: '',
  category: '',
  image_url: '',
  status: 'active',
}

const emptyWarehouseForm: WarehouseFormState = {
  name: '',
  address: '',
  contact_name: '',
  contact_phone: '',
  status: 'active',
}

const emptyInventoryForm: InventoryFormState = {
  warehouse_id: '',
  product_id: '',
  quantity: '',
  reserved_quantity: '',
}

const emptySortingBatchForm: SortingBatchFormState = {
  batch_no: '',
  warehouse_id: '',
  status: 'pending',
}

const emptyDeliveryRouteForm: DeliveryRouteFormState = {
  warehouse_id: '',
  route_name: '',
  driver_name: '',
  vehicle_no: '',
  status: 'pending',
  dispatch_date: '',
}

const emptyDeliveryRouteItemForm: DeliveryRouteItemFormState = {
  pickup_point_id: '',
  sequence_no: '',
  status: 'pending',
}

const productStatusOptions = ['active', 'inactive', 'draft']

const warehouseStatusOptions = ['active', 'inactive']

const sortingStatusOptions = ['pending', 'sorting', 'completed']

const deliveryRouteStatusOptions = [
  'pending',
  'dispatching',
  'completed',
  'cancelled',
]

const deliveryRouteItemStatusOptions = [
  'pending',
  'in_transit',
  'completed',
  'cancelled',
]

const orderStatusFilterOptions = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Processing', value: 'processing' },
  { label: 'Ready for Pickup', value: 'ready_for_pickup' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
]

const orderStatusOptions = [
  'pending',
  'processing',
  'ready_for_pickup',
  'completed',
  'cancelled',
]

function getPageTitle(pathname: string) {
  return menuItems.find((item) => item.path === pathname)?.label ?? 'Admin'
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-SG', {
    style: 'currency',
    currency: 'SGD',
  }).format(value)
}

function formatDate(value: string | null) {
  if (!value) {
    return '-'
  }

  return new Intl.DateTimeFormat('en-SG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function formatStatusLabel(value: string | null) {
  if (!value) {
    return '-'
  }

  return value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function formatSupabaseError(message: string, featureName: string) {
  if (message.includes('row-level security policy')) {
    return `${featureName} permission is blocked by Supabase RLS. Please run the matching SQL policy file in Supabase SQL Editor, then try again.`
  }

  return message
}

function sumTotalAmount(rows: Array<{ total_amount: number | string | null }>) {
  return rows.reduce((total, row) => {
    const value = row.total_amount ?? 0
    return total + Number(value || 0)
  }, 0)
}

function sumCommissionAmount(
  rows: Array<{ commission_amount: number | string | null }>,
) {
  return rows.reduce((total, row) => {
    const value = row.commission_amount ?? 0
    return total + Number(value || 0)
  }, 0)
}

function firstRelated<T>(value: T | T[] | null) {
  return Array.isArray(value) ? value[0] ?? null : value
}

function normalizeOrder(order: RawOrder): Order {
  return {
    ...order,
    profiles: firstRelated(order.profiles),
    pickup_points: firstRelated(order.pickup_points),
    warehouses: firstRelated(order.warehouses),
    order_items: (order.order_items ?? []).map((item) => ({
      ...item,
      products: firstRelated(item.products),
    })),
  }
}

function normalizePickupPoint(point: RawPickupPoint): PickupPoint {
  return {
    ...point,
    warehouses: firstRelated(point.warehouses),
  }
}

function normalizeDeliveryRoute(route: RawDeliveryRoute): DeliveryRoute {
  return {
    ...route,
    warehouses: firstRelated(route.warehouses),
    delivery_route_items: (route.delivery_route_items ?? [])
      .map((item) => ({
        ...item,
        pickup_points: firstRelated(item.pickup_points),
      }))
      .sort((firstItem, secondItem) => {
        return (firstItem.sequence_no ?? 0) - (secondItem.sequence_no ?? 0)
      }),
  }
}

function normalizeInventory(item: RawWarehouseInventory): WarehouseInventory {
  return {
    ...item,
    warehouses: firstRelated(item.warehouses),
    products: firstRelated(item.products),
  }
}

function normalizeSortingBatch(batch: RawSortingBatch): SortingBatch {
  return {
    ...batch,
    warehouses: firstRelated(batch.warehouses),
    sorting_items: (batch.sorting_items ?? []).map((item) => ({
      ...item,
      products: firstRelated(item.products),
    })),
  }
}

function normalizeSortingSourceOrder(
  order: RawSortingSourceOrder,
): SortingSourceOrder {
  return {
    ...order,
    order_items: (order.order_items ?? []).map((item) => ({
      ...item,
      products: firstRelated(item.products),
    })),
  }
}

function getSortingTotals(batch: SortingBatch) {
  const totalQuantity = batch.sorting_items.reduce(
    (total, item) => total + (item.total_quantity ?? 0),
    0,
  )
  const sortedQuantity = batch.sorting_items.reduce(
    (total, item) => total + (item.sorted_quantity ?? 0),
    0,
  )
  const remainingQuantity = Math.max(totalQuantity - sortedQuantity, 0)
  const progress = totalQuantity > 0 ? (sortedQuantity / totalQuantity) * 100 : 0

  return {
    totalQuantity,
    sortedQuantity,
    remainingQuantity,
    progress,
  }
}

function getRouteProgress(route: DeliveryRoute) {
  const totalStops = route.delivery_route_items.length
  const completedStops = route.delivery_route_items.filter(
    (item) => item.status === 'completed',
  ).length
  const progress = totalStops > 0 ? (completedStops / totalStops) * 100 : 0

  return {
    totalStops,
    completedStops,
    progress,
  }
}

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsLoading(true)

    if (!supabase) {
      setError('Supabase is not configured. Please add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the .env file.')
      setIsLoading(false)
      return
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setIsLoading(false)

    if (signInError) {
      setError(signInError.message)
      return
    }

    navigate('/dashboard')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <section className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
        <div className="mb-8">
          <p className="text-sm font-medium text-emerald-700">KakiBuy</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Admin Login
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in to manage products, orders, warehouse, and reports.
          </p>
          {!isSupabaseConfigured ? (
            <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Supabase is not configured yet. Add VITE_SUPABASE_URL and
              VITE_SUPABASE_ANON_KEY in your .env file, then restart npm run
              dev.
            </p>
          ) : null}
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-700"
              htmlFor="email"
            >
              Email
            </label>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@kakibuy.com"
              required
            />
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-700"
              htmlFor="password"
            >
              Password
            </label>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error ? (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            className="w-full rounded-md bg-emerald-700 px-4 py-2.5 font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-300"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </section>
    </main>
  )
}

function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const pageTitle = getPageTitle(location.pathname)

  async function handleLogout() {
    await supabase?.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white md:block">
        <div className="border-b border-slate-200 px-6 py-5">
          <p className="text-sm font-medium text-emerald-700">KakiBuy</p>
          <h1 className="mt-1 text-xl font-bold">Admin Web</h1>
        </div>

        <nav className="space-y-1 px-3 py-4">
          {menuItems.map((item) => (
            <NavLink
              className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
              key={item.path}
              to={item.path}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white px-4 py-4 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Admin
              </p>
              <h2 className="text-xl font-semibold">{pageTitle}</h2>
            </div>

            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              type="button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>

          <nav className="mt-4 flex gap-2 overflow-x-auto md:hidden">
            {menuItems.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`
                }
                key={item.path}
                to={item.path}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section className="rounded-lg bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-emerald-700">Day 1 Placeholder</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        This page is ready for the next phase. You can add tables, forms,
        filters, and reports here later.
      </p>
    </section>
  )
}

function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [recentOrdersStatusFilter, setRecentOrdersStatusFilter] =
    useState('all')
  const [lowStockItems, setLowStockItems] = useState<LowStockProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      if (!supabase) {
        setError('Supabase is not configured. Please check your .env file.')
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setError('')

      const client = supabase
      const recentOrdersQuery =
        recentOrdersStatusFilter === 'all'
          ? client
              .from('orders')
              .select('id, status, total_amount, created_at')
              .order('created_at', { ascending: false })
              .limit(5)
          : client
              .from('orders')
              .select('id, status, total_amount, created_at')
              .eq('status', recentOrdersStatusFilter)
              .order('created_at', { ascending: false })
              .limit(5)

      const [
        productsCount,
        ordersCount,
        pendingCount,
        processingCount,
        readyPickupCount,
        completedCount,
        revenueRows,
        lowStockCount,
        leadersCount,
        commissionRows,
        recentOrdersRows,
        lowStockRows,
      ] = await Promise.all([
        client.from('products').select('*', { count: 'exact', head: true }),
        client.from('orders').select('*', { count: 'exact', head: true }),
        client
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending'),
        client
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'processing'),
        client
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'ready_for_pickup'),
        client
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'completed'),
        client
          .from('orders')
          .select('total_amount')
          .neq('status', 'cancelled'),
        client
          .from('products')
          .select('*', { count: 'exact', head: true })
          .lte('stock', 10),
        client
          .from('leader_profiles')
          .select('*', { count: 'exact', head: true }),
        client.from('commissions').select('commission_amount'),
        recentOrdersQuery,
        client
          .from('products')
          .select('name, stock')
          .lte('stock', 10)
          .order('stock', { ascending: true })
          .limit(5),
      ])

      const queryError =
        productsCount.error ??
        ordersCount.error ??
        pendingCount.error ??
        processingCount.error ??
        readyPickupCount.error ??
        completedCount.error ??
        revenueRows.error ??
        lowStockCount.error ??
        leadersCount.error ??
        commissionRows.error ??
        recentOrdersRows.error ??
        lowStockRows.error

      if (queryError) {
        setError(queryError.message)
        setIsLoading(false)
        return
      }

      setStats({
        totalProducts: productsCount.count ?? 0,
        totalOrders: ordersCount.count ?? 0,
        pendingOrders: pendingCount.count ?? 0,
        processingOrders: processingCount.count ?? 0,
        readyPickupOrders: readyPickupCount.count ?? 0,
        completedOrders: completedCount.count ?? 0,
        totalRevenue: sumTotalAmount(revenueRows.data ?? []),
        lowStockProducts: lowStockCount.count ?? 0,
        totalLeaders: leadersCount.count ?? 0,
        totalCommissions: sumCommissionAmount(commissionRows.data ?? []),
      })
      setRecentOrders((recentOrdersRows.data ?? []) as RecentOrder[])
      setLowStockItems((lowStockRows.data ?? []) as LowStockProduct[])
      setIsLoading(false)
    }

    void loadDashboard()
  }, [recentOrdersStatusFilter])

  if (isLoading) {
    return (
      <section className="rounded-lg bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Loading dashboard...</p>
      </section>
    )
  }

  if (error) {
    return (
      <section className="rounded-lg border border-red-200 bg-red-50 p-6">
        <p className="text-sm font-medium text-red-800">Dashboard error</p>
        <p className="mt-2 text-sm text-red-700">{error}</p>
      </section>
    )
  }

  const statCards = [
    { label: 'Total Products', value: stats?.totalProducts ?? 0 },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0 },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? 0 },
    { label: 'Processing Orders', value: stats?.processingOrders ?? 0 },
    { label: 'Ready Pickup', value: stats?.readyPickupOrders ?? 0 },
    { label: 'Completed Orders', value: stats?.completedOrders ?? 0 },
    { label: 'Total Revenue', value: formatCurrency(stats?.totalRevenue ?? 0) },
    { label: 'Low Stock Products', value: stats?.lowStockProducts ?? 0 },
    { label: 'Total Leaders', value: stats?.totalLeaders ?? 0 },
    {
      label: 'Total Commissions',
      value: formatCurrency(stats?.totalCommissions ?? 0),
    },
  ]

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm font-medium text-emerald-700">Live Overview</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">
          Key KakiBuy admin numbers loaded from Supabase.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((card) => (
          <article className="rounded-lg bg-white p-5 shadow-sm" key={card.label}>
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {card.value}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <article className="rounded-lg bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Recent Orders
            </h2>

            <label className="flex items-center gap-2 text-sm text-slate-600">
              Status
              <select
                className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                value={recentOrdersStatusFilter}
                onChange={(event) =>
                  setRecentOrdersStatusFilter(event.target.value)
                }
              >
                {orderStatusFilterOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-4 font-medium">Order ID</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 pr-4 font-medium">Amount</th>
                  <th className="py-3 font-medium">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 pr-4 text-slate-900">{order.id}</td>
                      <td className="py-3 pr-4 text-slate-600">
                        {formatStatusLabel(order.status)}
                      </td>
                      <td className="py-3 pr-4 text-slate-900">
                        {formatCurrency(Number(order.total_amount ?? 0))}
                      </td>
                      <td className="py-3 text-slate-600">
                        {formatDate(order.created_at)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-4 text-slate-500" colSpan={4}>
                      No recent orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Low Stock Products
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-4 font-medium">Product Name</th>
                  <th className="py-3 font-medium">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStockItems.length > 0 ? (
                  lowStockItems.map((product) => (
                    <tr key={`${product.name}-${product.stock}`}>
                      <td className="py-3 pr-4 text-slate-900">
                        {product.name ?? 'Unnamed product'}
                      </td>
                      <td className="py-3 text-slate-600">{product.stock ?? 0}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-4 text-slate-500" colSpan={2}>
                      No low stock products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  )
}

function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [form, setForm] = useState<ProductFormState>(emptyProductForm)
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  async function loadProducts() {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    const { data, error: productsError } = await supabase
      .from('products')
      .select('id, name, description, price, stock, category, image_url, status, created_at')
      .order('created_at', { ascending: false })

    if (productsError) {
      setError(productsError.message)
      setProducts([])
      setIsLoading(false)
      return
    }

    setProducts((data ?? []) as Product[])
    setIsLoading(false)
  }

  useEffect(() => {
    void loadProducts()
  }, [])

  function resetForm() {
    setForm(emptyProductForm)
    setEditingProductId(null)
    setIsFormOpen(false)
  }

  function handleCreateClick() {
    setForm(emptyProductForm)
    setEditingProductId(null)
    setError('')
    setIsFormOpen(true)
  }

  function handleEditClick(product: Product) {
    setForm({
      name: product.name ?? '',
      description: product.description ?? '',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? ''),
      category: product.category ?? '',
      image_url: product.image_url ?? '',
      status: product.status ?? 'active',
    })
    setEditingProductId(product.id)
    setError('')
    setIsFormOpen(true)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    setIsSaving(true)
    setError('')

    const payload = {
      name: form.name,
      description: form.description || null,
      price: Number(form.price || 0),
      stock: Number(form.stock || 0),
      category: form.category || null,
      image_url: form.image_url || null,
      status: form.status,
    }

    const result = editingProductId
      ? await supabase.from('products').update(payload).eq('id', editingProductId)
      : await supabase.from('products').insert(payload)

    if (result.error) {
      setError(result.error.message)
      setIsSaving(false)
      return
    }

    resetForm()
    setIsSaving(false)
    await loadProducts()
  }

  async function handleDeleteClick(product: Product) {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    const shouldDelete = window.confirm(
      `Delete ${product.name ?? 'this product'}?`,
    )

    if (!shouldDelete) {
      return
    }

    setError('')
    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    await loadProducts()
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">Product Catalog</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Products</h1>
          <p className="mt-2 text-sm text-slate-600">
            Create, edit, and manage products shown in KakiBuy.
          </p>
        </div>

        <button
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
          type="button"
          onClick={handleCreateClick}
        >
          Create Product
        </button>
      </section>

      {error ? (
        <section className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">Products error</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </section>
      ) : null}

      {isFormOpen ? (
        <section className="rounded-lg bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingProductId ? 'Edit Product' : 'Create Product'}
            </h2>
            <button
              className="text-sm font-medium text-slate-500 hover:text-slate-900"
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>

          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="product-name">
                Name
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="product-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="product-category">
                Category
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="product-category"
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="product-price">
                Price
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="product-price"
                min="0"
                step="0.01"
                type="number"
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="product-stock">
                Stock
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="product-stock"
                min="0"
                step="1"
                type="number"
                value={form.stock}
                onChange={(event) => setForm({ ...form, stock: event.target.value })}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="product-status">
                Status
              </label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="product-status"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                {productStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="product-image-url">
                Image URL
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="product-image-url"
                type="url"
                value={form.image_url}
                onChange={(event) => setForm({ ...form, image_url: event.target.value })}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="product-description">
                Description
              </label>
              <textarea
                className="min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="product-description"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </div>

            <div className="md:col-span-2">
              <button
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-300"
                type="submit"
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : editingProductId ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="rounded-lg bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Product List</h2>
        </div>

        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading products...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Price</th>
                  <th className="px-6 py-3 font-medium">Stock</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Created</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.length > 0 ? (
                  products.map((product) => (
                    <tr key={product.id}>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {product.name ?? 'Unnamed product'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {product.category ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-900">
                        {formatCurrency(Number(product.price ?? 0))}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {product.stock ?? 0}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {product.status ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatDate(product.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                            type="button"
                            onClick={() => handleEditClick(product)}
                          >
                            Edit
                          </button>
                          <button
                            className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                            type="button"
                            onClick={() => void handleDeleteClick(product)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-6 text-slate-500" colSpan={7}>
                      No products found. Create your first product to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [nextStatus, setNextStatus] = useState('pending')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState('')

  const loadOrders = useCallback(async () => {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    let query = supabase
      .from('orders')
      .select(`
        id,
        profile_id,
        pickup_point_id,
        warehouse_id,
        status,
        total_amount,
        created_at,
        profiles (
          id,
          display_name,
          email,
          phone
        ),
        pickup_points (
          id,
          name,
          address
        ),
        warehouses (
          id,
          name
        ),
        order_items (
          id,
          quantity,
          price,
          subtotal,
          products (
            id,
            name,
            price
          )
        )
      `)
      .order('created_at', { ascending: false })

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter)
    }

    const { data, error: ordersError } = await query

    if (ordersError) {
      setError(ordersError.message)
      setOrders([])
      setSelectedOrder(null)
      setIsLoading(false)
      return
    }

    const nextOrders = ((data ?? []) as unknown as RawOrder[]).map(normalizeOrder)
    setOrders(nextOrders)
    setSelectedOrder((currentOrder) => {
      if (!currentOrder) {
        return null
      }

      return nextOrders.find((order) => order.id === currentOrder.id) ?? null
    })
    setIsLoading(false)
  }, [statusFilter])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  function handleSelectOrder(order: Order) {
    setSelectedOrder(order)
    setNextStatus(order.status ?? 'pending')
  }

  async function handleStatusChange(orderId: string, status: string) {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    setIsUpdating(true)
    setError('')

    const { error: updateError } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)

    if (updateError) {
      setError(updateError.message)
      setIsUpdating(false)
      return
    }

    await loadOrders()
    setIsUpdating(false)
  }

  async function handleSaveStatus() {
    if (!selectedOrder || nextStatus === selectedOrder.status) {
      return
    }

    await handleStatusChange(selectedOrder.id, nextStatus)
  }

  function getCustomerLabel(order: Order) {
    return order.profiles?.display_name || order.profiles?.email || order.profile_id || '-'
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">Order Management</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Orders</h1>
          <p className="mt-2 text-sm text-slate-600">
            Review customer orders, view items, and update order status.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-600">
          Status
          <select
            className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {orderStatusFilterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      {error ? (
        <section className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">Orders error</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </section>
      ) : null}

      <section className="rounded-lg bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Order List</h2>
        </div>

        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading orders...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Order ID</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Pickup Point</th>
                  <th className="px-6 py-3 font-medium">Warehouse</th>
                  <th className="px-6 py-3 font-medium">Created</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.length > 0 ? (
                  orders.map((order) => (
                    <tr
                      className={`cursor-pointer transition ${
                        selectedOrder?.id === order.id
                          ? 'bg-emerald-50'
                          : 'hover:bg-slate-50'
                      }`}
                      key={order.id}
                      onClick={() => handleSelectOrder(order)}
                    >
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {order.id}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {getCustomerLabel(order)}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatStatusLabel(order.status)}
                      </td>
                      <td className="px-6 py-4 text-slate-900">
                        {formatCurrency(Number(order.total_amount ?? 0))}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {order.pickup_points?.name ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {order.warehouses?.name ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            handleSelectOrder(order)
                          }}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-6 text-slate-500" colSpan={8}>
                      No orders found for this status.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Order Detail
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select an order above to inspect customer, pickup, and item details.
            </p>
          </div>

          {selectedOrder ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="text-sm font-medium text-slate-600">
                Update status
              </label>
              <select
                className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                value={nextStatus}
                onChange={(event) => setNextStatus(event.target.value)}
                disabled={isUpdating}
              >
                {orderStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {formatStatusLabel(status)}
                  </option>
                ))}
              </select>
              <button
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-300"
                type="button"
                onClick={() => void handleSaveStatus()}
                disabled={isUpdating || nextStatus === selectedOrder.status}
              >
                {isUpdating ? 'Saving...' : 'Save Status'}
              </button>
            </div>
          ) : null}
        </div>

        {selectedOrder ? (
          <div className="mt-5 space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div>
                <p className="text-sm font-medium text-slate-500">Order ID</p>
                <p className="mt-1 break-all text-sm text-slate-900">
                  {selectedOrder.id}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Status</p>
                <p className="mt-2 inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                  {formatStatusLabel(selectedOrder.status)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Total</p>
                <p className="mt-1 text-sm text-slate-900">
                  {formatCurrency(Number(selectedOrder.total_amount ?? 0))}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Created</p>
                <p className="mt-1 text-sm text-slate-900">
                  {formatDate(selectedOrder.created_at)}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-4">
                <h3 className="font-semibold text-slate-900">Customer Info</h3>
                <p className="mt-3 text-sm text-slate-600">
                  Name: {selectedOrder.profiles?.display_name ?? '-'}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Email: {selectedOrder.profiles?.email ?? '-'}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Phone: {selectedOrder.profiles?.phone ?? '-'}
                </p>
                <p className="mt-1 break-all text-sm text-slate-600">
                  Profile ID: {selectedOrder.profile_id ?? '-'}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 p-4">
                <h3 className="font-semibold text-slate-900">Pickup Point</h3>
                <p className="mt-3 text-sm text-slate-600">
                  Name: {selectedOrder.pickup_points?.name ?? '-'}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Address: {selectedOrder.pickup_points?.address ?? '-'}
                </p>
                <p className="mt-1 break-all text-sm text-slate-600">
                  Pickup Point ID: {selectedOrder.pickup_point_id ?? '-'}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Warehouse: {selectedOrder.warehouses?.name ?? '-'}
                </p>
                <p className="mt-1 break-all text-sm text-slate-600">
                  Warehouse ID: {selectedOrder.warehouse_id ?? '-'}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-3 pr-4 font-medium">Product</th>
                    <th className="py-3 pr-4 font-medium">Quantity</th>
                    <th className="py-3 pr-4 font-medium">Price</th>
                    <th className="py-3 font-medium">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedOrder.order_items.length > 0 ? (
                    selectedOrder.order_items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-4 text-slate-900">
                          {item.products?.name ?? 'Unnamed product'}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">
                          {item.quantity ?? 0}
                        </td>
                        <td className="py-3 pr-4 text-slate-900">
                          {formatCurrency(Number(item.price ?? 0))}
                        </td>
                        <td className="py-3 text-slate-900">
                          {formatCurrency(Number(item.subtotal ?? 0))}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="py-4 text-slate-500" colSpan={4}>
                        No product items found for this order.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No order selected
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Click a row or the View button in the order list to show details here.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

function PickupPage() {
  const [pickupPoints, setPickupPoints] = useState<PickupPoint[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadPickupPoints = useCallback(async () => {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    const { data, error: pickupError } = await supabase
      .from('pickup_points')
      .select(`
        id,
        name,
        address,
        warehouse_id,
        status,
        created_at,
        warehouses (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false })

    if (pickupError) {
      setError(pickupError.message)
      setPickupPoints([])
      setIsLoading(false)
      return
    }

    setPickupPoints(
      ((data ?? []) as unknown as RawPickupPoint[]).map(normalizePickupPoint),
    )
    setIsLoading(false)
  }, [])

  useEffect(() => {
    void loadPickupPoints()
  }, [loadPickupPoints])

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm font-medium text-emerald-700">Pickup Operations</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Pickup</h1>
        <p className="mt-2 text-sm text-slate-600">
          Review pickup points and confirm which warehouse serves each location.
        </p>
      </section>

      {error ? (
        <section className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">Pickup error</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </section>
      ) : null}

      <section className="rounded-lg bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Pickup Points</h2>
        </div>

        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading pickup points...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Address</th>
                  <th className="px-6 py-3 font-medium">Warehouse</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pickupPoints.length > 0 ? (
                  pickupPoints.map((point) => (
                    <tr key={point.id}>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {point.name ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {point.address ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {point.warehouses?.name ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatStatusLabel(point.status)}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatDate(point.created_at)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-6 text-slate-500" colSpan={5}>
                      No pickup points found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

function DispatchPage() {
  const [routes, setRoutes] = useState<DeliveryRoute[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [pickupPoints, setPickupPoints] = useState<PickupPoint[]>([])
  const [selectedRoute, setSelectedRoute] = useState<DeliveryRoute | null>(null)
  const [routeForm, setRouteForm] =
    useState<DeliveryRouteFormState>(emptyDeliveryRouteForm)
  const [routeItemForm, setRouteItemForm] =
    useState<DeliveryRouteItemFormState>(emptyDeliveryRouteItemForm)
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null)
  const [isRouteFormOpen, setIsRouteFormOpen] = useState(false)
  const [isItemFormOpen, setIsItemFormOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const loadDispatchData = useCallback(async () => {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    const [routesResult, warehousesResult, pickupPointsResult] = await Promise.all([
      supabase
        .from('delivery_routes')
        .select(`
          id,
          warehouse_id,
          route_name,
          driver_name,
          vehicle_no,
          status,
          dispatch_date,
          created_at,
          warehouses (
            id,
            name
          ),
          delivery_route_items (
            id,
            route_id,
            pickup_point_id,
            sequence_no,
            status,
            pickup_points (
              id,
              name,
              address
            )
          )
        `)
        .order('dispatch_date', { ascending: false }),
      supabase
        .from('warehouses')
        .select('id, name, address, contact_name, contact_phone, status, created_at')
        .order('name'),
      supabase
        .from('pickup_points')
        .select(`
          id,
          name,
          address,
          warehouse_id,
          status,
          created_at,
          warehouses (
            id,
            name
          )
        `)
        .order('name'),
    ])

    const queryError =
      routesResult.error ?? warehousesResult.error ?? pickupPointsResult.error

    if (queryError) {
      setError(formatSupabaseError(queryError.message, 'Dispatch'))
      setRoutes([])
      setWarehouses([])
      setPickupPoints([])
      setSelectedRoute(null)
      setIsLoading(false)
      return
    }

    const nextRoutes = ((routesResult.data ?? []) as unknown as RawDeliveryRoute[])
      .map(normalizeDeliveryRoute)
    setRoutes(nextRoutes)
    setWarehouses((warehousesResult.data ?? []) as Warehouse[])
    setPickupPoints(
      ((pickupPointsResult.data ?? []) as unknown as RawPickupPoint[]).map(
        normalizePickupPoint,
      ),
    )
    setSelectedRoute((currentRoute) => {
      if (!currentRoute) {
        return null
      }

      return nextRoutes.find((route) => route.id === currentRoute.id) ?? null
    })
    setIsLoading(false)
  }, [])

  useEffect(() => {
    void loadDispatchData()
  }, [loadDispatchData])

  function resetRouteForm() {
    setRouteForm(emptyDeliveryRouteForm)
    setEditingRouteId(null)
    setIsRouteFormOpen(false)
  }

  function resetRouteItemForm() {
    setRouteItemForm(emptyDeliveryRouteItemForm)
    setIsItemFormOpen(false)
  }

  function handleCreateRouteClick() {
    setRouteForm({
      ...emptyDeliveryRouteForm,
      route_name: `Route ${new Date().getTime()}`,
      dispatch_date: new Date().toISOString().slice(0, 10),
    })
    setEditingRouteId(null)
    setError('')
    setSuccessMessage('')
    setIsRouteFormOpen(true)
  }

  function handleEditRouteClick(route: DeliveryRoute) {
    setRouteForm({
      warehouse_id: route.warehouse_id ?? '',
      route_name: route.route_name ?? '',
      driver_name: route.driver_name ?? '',
      vehicle_no: route.vehicle_no ?? '',
      status: route.status ?? 'pending',
      dispatch_date: route.dispatch_date?.slice(0, 10) ?? '',
    })
    setEditingRouteId(route.id)
    setError('')
    setSuccessMessage('')
    setIsRouteFormOpen(true)
  }

  function handleSelectRoute(route: DeliveryRoute) {
    setSelectedRoute(route)
    setError('')
    setSuccessMessage('')
    resetRouteItemForm()
  }

  async function handleRouteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    setIsSaving(true)
    setError('')
    setSuccessMessage('')

    const payload = {
      warehouse_id: routeForm.warehouse_id,
      route_name: routeForm.route_name.trim(),
      driver_name: routeForm.driver_name.trim() || null,
      vehicle_no: routeForm.vehicle_no.trim() || null,
      status: routeForm.status,
      dispatch_date: routeForm.dispatch_date || null,
    }

    const result = editingRouteId
      ? await supabase
          .from('delivery_routes')
          .update(payload)
          .eq('id', editingRouteId)
      : await supabase.from('delivery_routes').insert(payload)

    if (result.error) {
      setError(formatSupabaseError(result.error.message, 'Dispatch'))
      setIsSaving(false)
      return
    }

    setSuccessMessage(
      editingRouteId
        ? 'Route updated successfully.'
        : 'Route created successfully.',
    )
    resetRouteForm()
    setIsSaving(false)
    await loadDispatchData()
  }

  async function handleDeleteRoute(route: DeliveryRoute) {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    if (!window.confirm(`Delete ${route.route_name ?? 'this route'}?`)) {
      return
    }

    setError('')
    setSuccessMessage('')

    const { error: itemsError } = await supabase
      .from('delivery_route_items')
      .delete()
      .eq('route_id', route.id)

    if (itemsError) {
      setError(formatSupabaseError(itemsError.message, 'Dispatch'))
      return
    }

    const { error: routeError } = await supabase
      .from('delivery_routes')
      .delete()
      .eq('id', route.id)

    if (routeError) {
      setError(formatSupabaseError(routeError.message, 'Dispatch'))
      return
    }

    if (selectedRoute?.id === route.id) {
      setSelectedRoute(null)
    }
    setSuccessMessage('Route deleted successfully.')
    await loadDispatchData()
  }

  async function handleAddRouteItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!supabase || !selectedRoute) {
      setError('Please select a route before adding pickup points.')
      return
    }

    const isDuplicate = selectedRoute.delivery_route_items.some(
      (item) => item.pickup_point_id === routeItemForm.pickup_point_id,
    )

    if (isDuplicate) {
      setError('This pickup point is already in the selected route.')
      setSuccessMessage('')
      return
    }

    setIsSaving(true)
    setError('')
    setSuccessMessage('')

    const { error: insertError } = await supabase
      .from('delivery_route_items')
      .insert({
        route_id: selectedRoute.id,
        pickup_point_id: routeItemForm.pickup_point_id,
        sequence_no: Number(routeItemForm.sequence_no || 0),
        status: routeItemForm.status,
      })

    if (insertError) {
      setError(formatSupabaseError(insertError.message, 'Dispatch'))
      setIsSaving(false)
      return
    }

    resetRouteItemForm()
    setSuccessMessage('Pickup point added to route successfully.')
    setIsSaving(false)
    await loadDispatchData()
  }

  async function handleUpdateRouteItem(
    item: DeliveryRouteItem,
    payload: Partial<Pick<DeliveryRouteItem, 'sequence_no' | 'status'>>,
  ) {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    setError('')
    setSuccessMessage('')

    const { error: updateError } = await supabase
      .from('delivery_route_items')
      .update(payload)
      .eq('id', item.id)

    if (updateError) {
      setError(formatSupabaseError(updateError.message, 'Dispatch'))
      return
    }

    setSuccessMessage('Route stop updated successfully.')
    await loadDispatchData()
  }

  async function handleDeleteRouteItem(item: DeliveryRouteItem) {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    setError('')
    setSuccessMessage('')

    const { error: deleteError } = await supabase
      .from('delivery_route_items')
      .delete()
      .eq('id', item.id)

    if (deleteError) {
      setError(formatSupabaseError(deleteError.message, 'Dispatch'))
      return
    }

    setSuccessMessage('Pickup point removed from route.')
    await loadDispatchData()
  }

  const selectedProgress = selectedRoute ? getRouteProgress(selectedRoute) : null
  const existingPickupPointIds = new Set(
    selectedRoute?.delivery_route_items.map((item) => item.pickup_point_id) ?? [],
  )
  const availablePickupPoints = selectedRoute
    ? pickupPoints.filter((point) => {
        const matchesWarehouse =
          !selectedRoute.warehouse_id ||
          point.warehouse_id === selectedRoute.warehouse_id
        return matchesWarehouse && !existingPickupPointIds.has(point.id)
      })
    : []
  const nextSequenceNo =
    selectedRoute && selectedRoute.delivery_route_items.length > 0
      ? Math.max(
          ...selectedRoute.delivery_route_items.map(
            (item) => item.sequence_no ?? 0,
          ),
        ) + 1
      : 1

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">
            Dispatch Operations
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Dispatch</h1>
          <p className="mt-2 text-sm text-slate-600">
            Plan delivery routes, assign pickup points, and track route progress.
          </p>
        </div>

        <button
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          type="button"
          onClick={handleCreateRouteClick}
        >
          Create Route
        </button>
      </section>

      {error ? (
        <section className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">Dispatch error</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </section>
      ) : null}

      {successMessage ? (
        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-medium text-emerald-800">
            {successMessage}
          </p>
        </section>
      ) : null}

      {isRouteFormOpen ? (
        <section className="rounded-lg bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingRouteId ? 'Edit Route' : 'Create Route'}
            </h2>
            <button
              className="text-sm font-medium text-slate-500 hover:text-slate-900"
              type="button"
              onClick={resetRouteForm}
            >
              Cancel
            </button>
          </div>

          <form className="grid gap-4 md:grid-cols-3" onSubmit={handleRouteSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="dispatch-route-name">
                Route Name
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="dispatch-route-name"
                value={routeForm.route_name}
                onChange={(event) =>
                  setRouteForm({ ...routeForm, route_name: event.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="dispatch-warehouse">
                Warehouse
              </label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="dispatch-warehouse"
                value={routeForm.warehouse_id}
                onChange={(event) =>
                  setRouteForm({ ...routeForm, warehouse_id: event.target.value })
                }
                required
              >
                <option value="">Select warehouse</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="dispatch-date">
                Dispatch Date
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="dispatch-date"
                type="date"
                value={routeForm.dispatch_date}
                onChange={(event) =>
                  setRouteForm({
                    ...routeForm,
                    dispatch_date: event.target.value,
                  })
                }
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="dispatch-driver">
                Driver
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="dispatch-driver"
                value={routeForm.driver_name}
                onChange={(event) =>
                  setRouteForm({ ...routeForm, driver_name: event.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="dispatch-vehicle">
                Vehicle
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="dispatch-vehicle"
                value={routeForm.vehicle_no}
                onChange={(event) =>
                  setRouteForm({ ...routeForm, vehicle_no: event.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="dispatch-status">
                Status
              </label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="dispatch-status"
                value={routeForm.status}
                onChange={(event) =>
                  setRouteForm({ ...routeForm, status: event.target.value })
                }
              >
                {deliveryRouteStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {formatStatusLabel(status)}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-emerald-300"
                type="submit"
                disabled={isSaving}
              >
                {isSaving
                  ? 'Saving...'
                  : editingRouteId
                    ? 'Save Route'
                    : 'Create Route'}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="rounded-lg bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Routes</h2>
        </div>

        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading routes...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Route Name</th>
                  <th className="px-6 py-3 font-medium">Warehouse</th>
                  <th className="px-6 py-3 font-medium">Driver</th>
                  <th className="px-6 py-3 font-medium">Vehicle</th>
                  <th className="px-6 py-3 font-medium">Dispatch Date</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {routes.length > 0 ? (
                  routes.map((route) => (
                    <tr
                      className={`cursor-pointer transition ${
                        selectedRoute?.id === route.id
                          ? 'bg-emerald-50'
                          : 'hover:bg-slate-50'
                      }`}
                      key={route.id}
                      onClick={() => handleSelectRoute(route)}
                    >
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {route.route_name ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {route.warehouses?.name ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {route.driver_name ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {route.vehicle_no ?? '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatDate(route.dispatch_date)}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatStatusLabel(route.status)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              handleSelectRoute(route)
                            }}
                          >
                            View
                          </button>
                          <button
                            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              handleEditRouteClick(route)
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              void handleDeleteRoute(route)
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-6 text-slate-500" colSpan={7}>
                      No routes found. Create your first dispatch route.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Route Detail
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a route above to manage pickup point sequence and progress.
            </p>
          </div>

          {selectedRoute ? (
            <button
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              type="button"
              onClick={() => {
                setRouteItemForm({
                  ...emptyDeliveryRouteItemForm,
                  sequence_no: String(nextSequenceNo),
                })
                setIsItemFormOpen(true)
                setError('')
                setSuccessMessage('')
              }}
            >
              Add Pickup Point
            </button>
          ) : null}
        </div>

        {selectedRoute && selectedProgress ? (
          <div className="mt-5 space-y-6">
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <p className="text-sm font-medium text-slate-500">Route</p>
                <p className="mt-1 text-sm text-slate-900">
                  {selectedRoute.route_name ?? '-'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Warehouse</p>
                <p className="mt-1 text-sm text-slate-900">
                  {selectedRoute.warehouses?.name ?? '-'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Stops</p>
                <p className="mt-1 text-sm text-slate-900">
                  {selectedProgress.completedStops} / {selectedProgress.totalStops}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Progress</p>
                <p className="mt-1 text-sm text-slate-900">
                  {Math.round(selectedProgress.progress)}%
                </p>
              </div>
            </div>

            <div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${selectedProgress.progress}%` }}
                />
              </div>
            </div>

            {isItemFormOpen ? (
              <form
                className="grid gap-4 rounded-lg border border-slate-200 p-4 md:grid-cols-4"
                onSubmit={handleAddRouteItem}
              >
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="route-pickup-point">
                    Pickup Point
                  </label>
                  <select
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    id="route-pickup-point"
                    value={routeItemForm.pickup_point_id}
                    onChange={(event) =>
                      setRouteItemForm({
                        ...routeItemForm,
                        pickup_point_id: event.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select pickup point</option>
                    {availablePickupPoints.map((point) => (
                      <option key={point.id} value={point.id}>
                        {point.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="route-sequence">
                    Sequence
                  </label>
                  <input
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    id="route-sequence"
                    min="1"
                    type="number"
                    value={routeItemForm.sequence_no}
                    onChange={(event) =>
                      setRouteItemForm({
                        ...routeItemForm,
                        sequence_no: event.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="route-item-status">
                    Status
                  </label>
                  <select
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    id="route-item-status"
                    value={routeItemForm.status}
                    onChange={(event) =>
                      setRouteItemForm({
                        ...routeItemForm,
                        status: event.target.value,
                      })
                    }
                  >
                    {deliveryRouteItemStatusOptions.map((status) => (
                      <option key={status} value={status}>
                        {formatStatusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2 md:col-span-4">
                  <button
                    className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-emerald-300"
                    type="submit"
                    disabled={isSaving || availablePickupPoints.length === 0}
                  >
                    {isSaving ? 'Saving...' : 'Add Pickup Point'}
                  </button>
                  <button
                    className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    type="button"
                    onClick={resetRouteItemForm}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-3 pr-4 font-medium">Pickup Point</th>
                    <th className="py-3 pr-4 font-medium">Sequence</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedRoute.delivery_route_items.length > 0 ? (
                    selectedRoute.delivery_route_items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-slate-900">
                            {item.pickup_points?.name ?? '-'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {item.pickup_points?.address ?? '-'}
                          </p>
                        </td>
                        <td className="py-3 pr-4">
                          <input
                            className="w-24 rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            min="1"
                            type="number"
                            defaultValue={item.sequence_no ?? 0}
                            onBlur={(event) => {
                              const nextValue = Number(event.target.value || 0)
                              if (nextValue !== (item.sequence_no ?? 0)) {
                                void handleUpdateRouteItem(item, {
                                  sequence_no: nextValue,
                                })
                              }
                            }}
                          />
                        </td>
                        <td className="py-3 pr-4">
                          <select
                            className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            value={item.status ?? 'pending'}
                            onChange={(event) =>
                              void handleUpdateRouteItem(item, {
                                status: event.target.value,
                              })
                            }
                          >
                            {deliveryRouteItemStatusOptions.map((status) => (
                              <option key={status} value={status}>
                                {formatStatusLabel(status)}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3">
                          <button
                            className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                            type="button"
                            onClick={() => void handleDeleteRouteItem(item)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="py-4 text-slate-500" colSpan={4}>
                        No pickup points added to this route yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No route selected
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Click a route row or View to manage pickup point sequence here.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

function WarehousePage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [inventory, setInventory] = useState<WarehouseInventory[]>([])
  const [products, setProducts] = useState<Array<Pick<Product, 'id' | 'name'>>>(
    [],
  )
  const [warehouseForm, setWarehouseForm] =
    useState<WarehouseFormState>(emptyWarehouseForm)
  const [inventoryForm, setInventoryForm] =
    useState<InventoryFormState>(emptyInventoryForm)
  const [editingWarehouseId, setEditingWarehouseId] = useState<string | null>(
    null,
  )
  const [editingInventoryId, setEditingInventoryId] = useState<string | null>(
    null,
  )
  const [inventoryWarehouseFilter, setInventoryWarehouseFilter] =
    useState('all')
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState('all')
  const [inventoryProductFilter, setInventoryProductFilter] = useState('all')
  const [inventoryStockFilter, setInventoryStockFilter] = useState('all')
  const [isWarehouseFormOpen, setIsWarehouseFormOpen] = useState(false)
  const [isInventoryFormOpen, setIsInventoryFormOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function loadWarehouseData() {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    const [warehousesResult, inventoryResult, productsResult] =
      await Promise.all([
        supabase
          .from('warehouses')
          .select('id, name, address, contact_name, contact_phone, status, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('warehouse_inventory')
          .select(`
            id,
            warehouse_id,
            product_id,
            quantity,
            reserved_quantity,
            warehouses (
              id,
              name
            ),
            products (
              id,
              name,
              category
            )
          `)
          .order('id', { ascending: false }),
        supabase.from('products').select('id, name').order('name'),
      ])

    const queryError =
      warehousesResult.error ?? inventoryResult.error ?? productsResult.error

    if (queryError) {
      setError(queryError.message)
      setWarehouses([])
      setInventory([])
      setProducts([])
      setIsLoading(false)
      return
    }

    setWarehouses((warehousesResult.data ?? []) as Warehouse[])
    setInventory(
      ((inventoryResult.data ?? []) as unknown as RawWarehouseInventory[]).map(
        normalizeInventory,
      ),
    )
    setProducts((productsResult.data ?? []) as Array<Pick<Product, 'id' | 'name'>>)
    setIsLoading(false)
  }

  useEffect(() => {
    void loadWarehouseData()
  }, [])

  function resetWarehouseForm() {
    setWarehouseForm(emptyWarehouseForm)
    setEditingWarehouseId(null)
    setIsWarehouseFormOpen(false)
  }

  function resetInventoryForm() {
    setInventoryForm(emptyInventoryForm)
    setEditingInventoryId(null)
    setIsInventoryFormOpen(false)
  }

  function handleCreateWarehouseClick() {
    setWarehouseForm(emptyWarehouseForm)
    setEditingWarehouseId(null)
    setError('')
    setSuccessMessage('')
    setIsWarehouseFormOpen(true)
  }

  function handleEditWarehouseClick(warehouse: Warehouse) {
    setWarehouseForm({
      name: warehouse.name ?? '',
      address: warehouse.address ?? '',
      contact_name: warehouse.contact_name ?? '',
      contact_phone: warehouse.contact_phone ?? '',
      status: warehouse.status ?? 'active',
    })
    setEditingWarehouseId(warehouse.id)
    setError('')
    setSuccessMessage('')
    setIsWarehouseFormOpen(true)
  }

  function handleCreateInventoryClick() {
    setInventoryForm(emptyInventoryForm)
    setEditingInventoryId(null)
    setError('')
    setSuccessMessage('')
    setIsInventoryFormOpen(true)
  }

  function handleEditInventoryClick(item: WarehouseInventory) {
    setInventoryForm({
      warehouse_id: item.warehouse_id,
      product_id: item.product_id,
      quantity: String(item.quantity ?? ''),
      reserved_quantity: String(item.reserved_quantity ?? ''),
    })
    setEditingInventoryId(item.id)
    setError('')
    setSuccessMessage('')
    setIsInventoryFormOpen(true)
  }

  const existingInventoryMatch =
    !editingInventoryId && inventoryForm.warehouse_id && inventoryForm.product_id
      ? inventory.find(
          (item) =>
            item.warehouse_id === inventoryForm.warehouse_id &&
            item.product_id === inventoryForm.product_id,
        ) ?? null
      : null

  async function handleWarehouseSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    const normalizedWarehouseName = warehouseForm.name.trim().toLowerCase()
    const duplicateWarehouse = warehouses.find(
      (warehouse) =>
        warehouse.id !== editingWarehouseId &&
        warehouse.name?.trim().toLowerCase() === normalizedWarehouseName,
    )

    if (duplicateWarehouse) {
      setError(
        `Warehouse name "${warehouseForm.name}" already exists. Please use a unique warehouse name or edit the existing warehouse.`,
      )
      setSuccessMessage('')
      return
    }

    setIsSaving(true)
    setError('')
    setSuccessMessage('')

    const payload = {
      name: warehouseForm.name.trim(),
      address: warehouseForm.address || null,
      contact_name: warehouseForm.contact_name || null,
      contact_phone: warehouseForm.contact_phone || null,
      status: warehouseForm.status,
    }

    const result = editingWarehouseId
      ? await supabase.from('warehouses').update(payload).eq('id', editingWarehouseId)
      : await supabase.from('warehouses').insert(payload)

    if (result.error) {
      setError(result.error.message)
      setIsSaving(false)
      return
    }

    resetWarehouseForm()
    setSuccessMessage(
      editingWarehouseId
        ? 'Warehouse updated successfully.'
        : 'Warehouse created successfully.',
    )
    setIsSaving(false)
    await loadWarehouseData()
  }

  async function handleInventorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    setIsSaving(true)
    setError('')
    setSuccessMessage('')

    const payload = {
      warehouse_id: inventoryForm.warehouse_id,
      product_id: inventoryForm.product_id,
      quantity: Number(inventoryForm.quantity || 0),
      reserved_quantity: Number(inventoryForm.reserved_quantity || 0),
    }

    const inventoryIdToUpdate = editingInventoryId ?? existingInventoryMatch?.id
    const isUpdatingExistingInventory = Boolean(inventoryIdToUpdate)

    const result = inventoryIdToUpdate
      ? await supabase
          .from('warehouse_inventory')
          .update(payload)
          .eq('id', inventoryIdToUpdate)
      : await supabase.from('warehouse_inventory').insert(payload)

    if (result.error) {
      setError(result.error.message)
      setIsSaving(false)
      return
    }

    resetInventoryForm()
    setSuccessMessage(
      isUpdatingExistingInventory
        ? 'Inventory updated successfully.'
        : 'Inventory created successfully.',
    )
    setIsSaving(false)
    await loadWarehouseData()
  }

  async function handleDeleteWarehouse(warehouse: Warehouse) {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    if (!window.confirm(`Delete ${warehouse.name ?? 'this warehouse'}?`)) {
      return
    }

    setError('')
    setSuccessMessage('')

    const { error: deleteError } = await supabase
      .from('warehouses')
      .delete()
      .eq('id', warehouse.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    setSuccessMessage('Warehouse deleted successfully.')
    await loadWarehouseData()
  }

  async function handleDeleteInventory(item: WarehouseInventory) {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    if (!window.confirm('Delete this inventory record?')) {
      return
    }

    setError('')
    setSuccessMessage('')

    const { error: deleteError } = await supabase
      .from('warehouse_inventory')
      .delete()
      .eq('id', item.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    setSuccessMessage('Inventory deleted successfully.')
    await loadWarehouseData()
  }

  const inventoryCategories = Array.from(
    new Set(
      inventory
        .map((item) => item.products?.category)
        .filter((category): category is string => Boolean(category)),
    ),
  ).sort()

  const filteredInventory = inventory.filter((item) => {
    const quantity = item.quantity ?? 0
    const reservedQuantity = item.reserved_quantity ?? 0
    const availableQuantity = quantity - reservedQuantity

    const matchesWarehouse =
      inventoryWarehouseFilter === 'all' ||
      item.warehouse_id === inventoryWarehouseFilter
    const matchesCategory =
      inventoryCategoryFilter === 'all' ||
      item.products?.category === inventoryCategoryFilter
    const matchesProduct =
      inventoryProductFilter === 'all' || item.product_id === inventoryProductFilter
    const matchesStock =
      inventoryStockFilter === 'all' ||
      (inventoryStockFilter === 'available' && availableQuantity > 10) ||
      (inventoryStockFilter === 'low' &&
        availableQuantity > 0 &&
        availableQuantity <= 10) ||
      (inventoryStockFilter === 'out' && availableQuantity <= 0)

    return matchesWarehouse && matchesCategory && matchesProduct && matchesStock
  })

  function resetInventoryFilters() {
    setInventoryWarehouseFilter('all')
    setInventoryCategoryFilter('all')
    setInventoryProductFilter('all')
    setInventoryStockFilter('all')
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">
            Warehouse Operations
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Warehouse</h1>
          <p className="mt-2 text-sm text-slate-600">
            Manage warehouses and stock records across KakiBuy.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            type="button"
            onClick={handleCreateInventoryClick}
          >
            Add Inventory
          </button>
          <button
            className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
            type="button"
            onClick={handleCreateWarehouseClick}
          >
            Create Warehouse
          </button>
        </div>
      </section>

      {error ? (
        <section className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">Warehouse error</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </section>
      ) : null}

      {successMessage ? (
        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-medium text-emerald-800">
            {successMessage}
          </p>
        </section>
      ) : null}

      {isWarehouseFormOpen ? (
        <section className="rounded-lg bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingWarehouseId ? 'Edit Warehouse' : 'Create Warehouse'}
            </h2>
            <button
              className="text-sm font-medium text-slate-500 hover:text-slate-900"
              type="button"
              onClick={resetWarehouseForm}
            >
              Cancel
            </button>
          </div>

          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleWarehouseSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="warehouse-name">
                Name
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="warehouse-name"
                value={warehouseForm.name}
                onChange={(event) => setWarehouseForm({ ...warehouseForm, name: event.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="warehouse-status">
                Status
              </label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="warehouse-status"
                value={warehouseForm.status}
                onChange={(event) => setWarehouseForm({ ...warehouseForm, status: event.target.value })}
              >
                {warehouseStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="warehouse-contact-name">
                Contact Name
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="warehouse-contact-name"
                value={warehouseForm.contact_name}
                onChange={(event) => setWarehouseForm({ ...warehouseForm, contact_name: event.target.value })}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="warehouse-contact-phone">
                Contact Phone
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="warehouse-contact-phone"
                value={warehouseForm.contact_phone}
                onChange={(event) => setWarehouseForm({ ...warehouseForm, contact_phone: event.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="warehouse-address">
                Address
              </label>
              <textarea
                className="min-h-20 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="warehouse-address"
                value={warehouseForm.address}
                onChange={(event) => setWarehouseForm({ ...warehouseForm, address: event.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <button
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-emerald-300"
                type="submit"
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : editingWarehouseId ? 'Save Warehouse' : 'Create Warehouse'}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {isInventoryFormOpen ? (
        <section className="rounded-lg bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingInventoryId
                ? 'Edit Inventory'
                : existingInventoryMatch
                  ? 'Update Existing Inventory'
                  : 'Create Inventory'}
            </h2>
            <button
              className="text-sm font-medium text-slate-500 hover:text-slate-900"
              type="button"
              onClick={resetInventoryForm}
            >
              Cancel
            </button>
          </div>

          {existingInventoryMatch ? (
            <div className="mb-5 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800">
              This warehouse already has this product. Saving will update the
              existing inventory record instead of creating a duplicate.
            </div>
          ) : null}

          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleInventorySubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="inventory-warehouse">
                Warehouse
              </label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="inventory-warehouse"
                value={inventoryForm.warehouse_id}
                onChange={(event) => setInventoryForm({ ...inventoryForm, warehouse_id: event.target.value })}
                required
              >
                <option value="">Select warehouse</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="inventory-product">
                Product
              </label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="inventory-product"
                value={inventoryForm.product_id}
                onChange={(event) => setInventoryForm({ ...inventoryForm, product_id: event.target.value })}
                required
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="inventory-quantity">
                Quantity
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="inventory-quantity"
                min="0"
                type="number"
                value={inventoryForm.quantity}
                onChange={(event) => setInventoryForm({ ...inventoryForm, quantity: event.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="inventory-reserved">
                Reserved Quantity
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="inventory-reserved"
                min="0"
                type="number"
                value={inventoryForm.reserved_quantity}
                onChange={(event) => setInventoryForm({ ...inventoryForm, reserved_quantity: event.target.value })}
                required
              />
            </div>
            <div className="md:col-span-2">
              <button
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-emerald-300"
                type="submit"
                disabled={isSaving}
              >
                {isSaving
                  ? 'Saving...'
                  : editingInventoryId || existingInventoryMatch
                    ? 'Update Inventory'
                    : 'Create Inventory'}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="rounded-lg bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Warehouses</h2>
        </div>
        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading warehouses...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Address</th>
                  <th className="px-6 py-3 font-medium">Contact</th>
                  <th className="px-6 py-3 font-medium">Phone</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Created</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {warehouses.length > 0 ? (
                  warehouses.map((warehouse) => (
                    <tr key={warehouse.id}>
                      <td className="px-6 py-4 font-medium text-slate-900">{warehouse.name}</td>
                      <td className="px-6 py-4 text-slate-600">{warehouse.address ?? '-'}</td>
                      <td className="px-6 py-4 text-slate-600">{warehouse.contact_name ?? '-'}</td>
                      <td className="px-6 py-4 text-slate-600">{warehouse.contact_phone ?? '-'}</td>
                      <td className="px-6 py-4 text-slate-600">{warehouse.status ?? '-'}</td>
                      <td className="px-6 py-4 text-slate-600">{formatDate(warehouse.created_at)}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                            type="button"
                            onClick={() => handleEditWarehouseClick(warehouse)}
                          >
                            Edit
                          </button>
                          <button
                            className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                            type="button"
                            onClick={() => void handleDeleteWarehouse(warehouse)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-6 text-slate-500" colSpan={7}>
                      No warehouses found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-lg bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Inventory</h2>
              <p className="mt-1 text-sm text-slate-500">
                Filter stock by warehouse, product category, product, or stock status.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <label className="text-sm text-slate-600">
                Warehouse
                <select
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  value={inventoryWarehouseFilter}
                  onChange={(event) => setInventoryWarehouseFilter(event.target.value)}
                >
                  <option value="all">All Warehouses</option>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm text-slate-600">
                Category
                <select
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  value={inventoryCategoryFilter}
                  onChange={(event) => setInventoryCategoryFilter(event.target.value)}
                >
                  <option value="all">All Categories</option>
                  {inventoryCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm text-slate-600">
                Product
                <select
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  value={inventoryProductFilter}
                  onChange={(event) => setInventoryProductFilter(event.target.value)}
                >
                  <option value="all">All Products</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm text-slate-600">
                Stock
                <select
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  value={inventoryStockFilter}
                  onChange={(event) => setInventoryStockFilter(event.target.value)}
                >
                  <option value="all">All Stock</option>
                  <option value="available">Available &gt; 10</option>
                  <option value="low">Low Stock 1-10</option>
                  <option value="out">Out of Stock</option>
                </select>
              </label>

              <button
                className="self-end rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                type="button"
                onClick={resetInventoryFilters}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading inventory...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Warehouse</th>
                  <th className="px-6 py-3 font-medium">Product</th>
                  <th className="px-6 py-3 font-medium">Quantity</th>
                  <th className="px-6 py-3 font-medium">Reserved</th>
                  <th className="px-6 py-3 font-medium">Available</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInventory.length > 0 ? (
                  filteredInventory.map((item) => {
                    const quantity = item.quantity ?? 0
                    const reservedQuantity = item.reserved_quantity ?? 0
                    return (
                      <tr key={item.id}>
                        <td className="px-6 py-4 text-slate-900">{item.warehouses?.name ?? '-'}</td>
                        <td className="px-6 py-4 text-slate-600">{item.products?.name ?? '-'}</td>
                        <td className="px-6 py-4 text-slate-600">{quantity}</td>
                        <td className="px-6 py-4 text-slate-600">{reservedQuantity}</td>
                        <td className="px-6 py-4 font-medium text-slate-900">{quantity - reservedQuantity}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                              type="button"
                              onClick={() => handleEditInventoryClick(item)}
                            >
                              Edit
                            </button>
                            <button
                              className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                              type="button"
                              onClick={() => void handleDeleteInventory(item)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td className="px-6 py-6 text-slate-500" colSpan={6}>
                      No inventory records found for the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

function SortingPage() {
  const [batches, setBatches] = useState<SortingBatch[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [sourceOrders, setSourceOrders] = useState<SortingSourceOrder[]>([])
  const [selectedBatch, setSelectedBatch] = useState<SortingBatch | null>(null)
  const [batchForm, setBatchForm] =
    useState<SortingBatchFormState>(emptySortingBatchForm)
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([])
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const loadSortingData = useCallback(async () => {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    const [batchesResult, warehousesResult, sourceOrdersResult] = await Promise.all([
      supabase
        .from('sorting_batches')
        .select(`
          id,
          batch_no,
          warehouse_id,
          status,
          created_at,
          warehouses (
            id,
            name
          ),
          sorting_items (
            id,
            total_quantity,
            sorted_quantity,
            products (
              id,
              name
            )
          )
        `)
        .order('created_at', { ascending: false }),
      supabase
        .from('warehouses')
        .select('id, name, address, contact_name, contact_phone, status, created_at')
        .order('name'),
      supabase
        .from('orders')
        .select(`
          id,
          warehouse_id,
          status,
          total_amount,
          created_at,
          order_items (
            id,
            product_id,
            quantity,
            products (
              id,
              name
            )
          )
        `)
        .in('status', ['pending', 'processing'])
        .order('created_at', { ascending: false }),
    ])

    const queryError =
      batchesResult.error ?? warehousesResult.error ?? sourceOrdersResult.error

    if (queryError) {
      setError(queryError.message)
      setBatches([])
      setWarehouses([])
      setSourceOrders([])
      setSelectedBatch(null)
      setIsLoading(false)
      return
    }

    const nextBatches = ((batchesResult.data ?? []) as unknown as RawSortingBatch[]).map(
      normalizeSortingBatch,
    )
    setBatches(nextBatches)
    setWarehouses((warehousesResult.data ?? []) as Warehouse[])
    setSourceOrders(
      ((sourceOrdersResult.data ?? []) as unknown as RawSortingSourceOrder[]).map(
        normalizeSortingSourceOrder,
      ),
    )
    setSelectedBatch((currentBatch) => {
      if (!currentBatch) {
        return null
      }

      return nextBatches.find((batch) => batch.id === currentBatch.id) ?? null
    })
    setIsLoading(false)
  }, [])

  useEffect(() => {
    void loadSortingData()
  }, [loadSortingData])

  function resetBatchForm() {
    setBatchForm(emptySortingBatchForm)
    setEditingBatchId(null)
    setSelectedOrderIds([])
    setIsFormOpen(false)
  }

  function handleCreateBatchClick() {
    setBatchForm({
      ...emptySortingBatchForm,
      batch_no: `SB-${new Date().getTime()}`,
    })
    setEditingBatchId(null)
    setSelectedOrderIds([])
    setError('')
    setSuccessMessage('')
    setIsFormOpen(true)
  }

  function handleEditBatchClick(batch: SortingBatch) {
    setBatchForm({
      batch_no: batch.batch_no ?? '',
      warehouse_id: batch.warehouse_id ?? '',
      status: batch.status ?? 'pending',
    })
    setEditingBatchId(batch.id)
    setSelectedOrderIds([])
    setError('')
    setSuccessMessage('')
    setIsFormOpen(true)
  }

  function toggleSourceOrder(orderId: string) {
    setSelectedOrderIds((currentOrderIds) =>
      currentOrderIds.includes(orderId)
        ? currentOrderIds.filter((id) => id !== orderId)
        : [...currentOrderIds, orderId],
    )
  }

  function handleSelectBatch(batch: SortingBatch) {
    setSelectedBatch(batch)
  }

  async function handleBatchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    if (!editingBatchId && !batchForm.warehouse_id) {
      setError('Please select a warehouse before creating a sorting batch.')
      setSuccessMessage('')
      return
    }

    const availableSourceOrders = sourceOrders.filter(
      (order) => order.warehouse_id === batchForm.warehouse_id,
    )

    if (!editingBatchId && selectedOrderIds.length === 0) {
      setError('Please select at least one order to create a sorting batch.')
      setSuccessMessage('')
      return
    }

    const selectedOrders = availableSourceOrders.filter((order) =>
      selectedOrderIds.includes(order.id),
    )
    const productQuantities = new Map<string, number>()

    if (!editingBatchId) {
      selectedOrders.forEach((order) => {
        order.order_items.forEach((item) => {
          productQuantities.set(
            item.product_id,
            (productQuantities.get(item.product_id) ?? 0) + (item.quantity ?? 0),
          )
        })
      })

      if (productQuantities.size === 0) {
        setError('Selected orders do not have product items to sort.')
        setSuccessMessage('')
        return
      }

      if (selectedOrders.length !== selectedOrderIds.length) {
        setError('Some selected orders do not belong to this warehouse. Please review the order selection.')
        setSuccessMessage('')
        return
      }
    }

    setIsSaving(true)
    setError('')
    setSuccessMessage('')

    const payload = {
      batch_no: batchForm.batch_no.trim(),
      warehouse_id: batchForm.warehouse_id,
      status: batchForm.status,
    }

    const result = editingBatchId
      ? await supabase
          .from('sorting_batches')
          .update(payload)
          .eq('id', editingBatchId)
      : await supabase.from('sorting_batches').insert(payload).select('id').single()

    if (result.error) {
      setError(result.error.message)
      setIsSaving(false)
      return
    }

    if (!editingBatchId) {
      const batchId = result.data?.id

      if (!batchId) {
        setError('Sorting batch was created, but the batch id was not returned.')
        setIsSaving(false)
        return
      }

      const sortingItemsPayload = Array.from(productQuantities.entries()).map(
        ([productId, totalQuantity]) => ({
          batch_id: batchId,
          product_id: productId,
          total_quantity: totalQuantity,
          sorted_quantity: 0,
        }),
      )

      const { error: itemsError } = await supabase
        .from('sorting_items')
        .insert(sortingItemsPayload)

      if (itemsError) {
        setError(itemsError.message)
        setIsSaving(false)
        return
      }
    }

    resetBatchForm()
    setSuccessMessage(
      editingBatchId
        ? 'Sorting batch updated successfully.'
        : 'Sorting batch created successfully.',
    )
    setIsSaving(false)
    await loadSortingData()
  }

  async function handleDeleteBatch(batch: SortingBatch) {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    if (!window.confirm(`Delete ${batch.batch_no ?? 'this batch'}?`)) {
      return
    }

    setError('')
    setSuccessMessage('')

    const { error: deleteError } = await supabase
      .from('sorting_batches')
      .delete()
      .eq('id', batch.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    setSuccessMessage('Sorting batch deleted successfully.')
    await loadSortingData()
  }

  async function handleChangeSorted(item: SortingItem, change: number) {
    if (!supabase || !selectedBatch) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    const totalQuantity = item.total_quantity ?? 0
    const currentSorted = item.sorted_quantity ?? 0
    const nextSorted = Math.min(Math.max(currentSorted + change, 0), totalQuantity)

    setError('')
    setSuccessMessage('')

    const { error: updateError } = await supabase
      .from('sorting_items')
      .update({ sorted_quantity: nextSorted })
      .eq('id', item.id)

    if (updateError) {
      setError(updateError.message)
      return
    }

    setSuccessMessage('Sorted quantity updated successfully.')
    await loadSortingData()
  }

  async function handleCompleteBatch(batch: SortingBatch) {
    if (!supabase) {
      setError('Supabase is not configured. Please check your .env file.')
      return
    }

    setError('')
    setSuccessMessage('')

    const { error: updateError } = await supabase
      .from('sorting_batches')
      .update({ status: 'completed' })
      .eq('id', batch.id)

    if (updateError) {
      setError(updateError.message)
      return
    }

    setSuccessMessage('Sorting batch completed successfully.')
    await loadSortingData()
  }

  const availableSourceOrders = batchForm.warehouse_id
    ? sourceOrders.filter((order) => order.warehouse_id === batchForm.warehouse_id)
    : []
  const selectedTotals = selectedBatch ? getSortingTotals(selectedBatch) : null

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">
            Sorting Operations
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Sorting</h1>
          <p className="mt-2 text-sm text-slate-600">
            Create sorting batches and track product sorting progress.
          </p>
        </div>

        <button
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          type="button"
          onClick={handleCreateBatchClick}
        >
          Create Batch From Orders
        </button>
      </section>

      {error ? (
        <section className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">Sorting error</p>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </section>
      ) : null}

      {successMessage ? (
        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-medium text-emerald-800">
            {successMessage}
          </p>
        </section>
      ) : null}

      {isFormOpen ? (
        <section className="rounded-lg bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingBatchId ? 'Edit Sorting Batch' : 'Create Batch From Orders'}
            </h2>
            <button
              className="text-sm font-medium text-slate-500 hover:text-slate-900"
              type="button"
              onClick={resetBatchForm}
            >
              Cancel
            </button>
          </div>

          <form className="grid gap-4 md:grid-cols-3" onSubmit={handleBatchSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="sorting-batch-no">
                Batch No
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="sorting-batch-no"
                value={batchForm.batch_no}
                onChange={(event) =>
                  setBatchForm({ ...batchForm, batch_no: event.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="sorting-warehouse">
                Warehouse
              </label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="sorting-warehouse"
                value={batchForm.warehouse_id}
                onChange={(event) => {
                  setBatchForm({ ...batchForm, warehouse_id: event.target.value })
                  setSelectedOrderIds([])
                }}
                required
              >
                <option value="">Select warehouse</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="sorting-status">
                Status
              </label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                id="sorting-status"
                value={batchForm.status}
                onChange={(event) =>
                  setBatchForm({ ...batchForm, status: event.target.value })
                }
              >
                {sortingStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {formatStatusLabel(status)}
                  </option>
                ))}
              </select>
            </div>

            {!editingBatchId ? (
              <div className="md:col-span-3">
                <div className="rounded-lg border border-slate-200">
                  <div className="border-b border-slate-200 px-4 py-3">
                    <p className="font-medium text-slate-900">Select Orders</p>
                    <p className="mt-1 text-sm text-slate-500">
                      Pending and processing orders will be grouped by product to
                      create sorting items.
                    </p>
                  </div>

                  <div className="max-h-72 overflow-y-auto">
                    {!batchForm.warehouse_id ? (
                      <p className="px-4 py-6 text-sm text-slate-500">
                        Select a warehouse first to see orders for sorting.
                      </p>
                    ) : availableSourceOrders.length > 0 ? (
                      availableSourceOrders.map((order) => {
                        const itemCount = order.order_items.reduce(
                          (total, item) => total + (item.quantity ?? 0),
                          0,
                        )

                        return (
                          <label
                            className="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0 hover:bg-slate-50"
                            key={order.id}
                          >
                            <input
                              checked={selectedOrderIds.includes(order.id)}
                              onChange={() => toggleSourceOrder(order.id)}
                              type="checkbox"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="break-all text-sm font-medium text-slate-900">
                                {order.id}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {formatStatusLabel(order.status)} · {itemCount}{' '}
                                items · {formatCurrency(Number(order.total_amount ?? 0))} ·{' '}
                                {formatDate(order.created_at)}
                              </p>
                            </div>
                          </label>
                        )
                      })
                    ) : (
                      <p className="px-4 py-6 text-sm text-slate-500">
                        No pending or processing orders are available for this warehouse.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="md:col-span-3">
              <button
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-emerald-300"
                type="submit"
                disabled={isSaving}
              >
                {isSaving
                  ? 'Saving...'
                  : editingBatchId
                    ? 'Save Batch'
                    : 'Create Batch From Orders'}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="rounded-lg bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Sorting Batch
          </h2>
        </div>

        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">Loading sorting batches...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">Batch No</th>
                  <th className="px-6 py-3 font-medium">Warehouse</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Total Items</th>
                  <th className="px-6 py-3 font-medium">Created Time</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.length > 0 ? (
                  batches.map((batch) => {
                    const totals = getSortingTotals(batch)

                    return (
                      <tr
                        className={`cursor-pointer transition ${
                          selectedBatch?.id === batch.id
                            ? 'bg-emerald-50'
                            : 'hover:bg-slate-50'
                        }`}
                        key={batch.id}
                        onClick={() => handleSelectBatch(batch)}
                      >
                        <td className="px-6 py-4 font-medium text-slate-900">
                          {batch.batch_no ?? '-'}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {batch.warehouses?.name ?? '-'}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {formatStatusLabel(batch.status)}
                        </td>
                        <td className="px-6 py-4 text-slate-900">
                          {totals.totalQuantity}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {formatDate(batch.created_at)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                handleSelectBatch(batch)
                              }}
                            >
                              View
                            </button>
                            <button
                              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                handleEditBatchClick(batch)
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                void handleDeleteBatch(batch)
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td className="px-6 py-6 text-slate-500" colSpan={6}>
                      No sorting batches found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Batch Detail
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Click a sorting batch above to manage item progress.
            </p>
          </div>

          {selectedBatch ? (
            <button
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-300"
              type="button"
              onClick={() => void handleCompleteBatch(selectedBatch)}
              disabled={selectedBatch.status === 'completed'}
            >
              Complete Batch
            </button>
          ) : null}
        </div>

        {selectedBatch && selectedTotals ? (
          <div className="mt-5 space-y-6">
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <p className="text-sm font-medium text-slate-500">Batch No</p>
                <p className="mt-1 text-sm text-slate-900">
                  {selectedBatch.batch_no ?? '-'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Warehouse</p>
                <p className="mt-1 text-sm text-slate-900">
                  {selectedBatch.warehouses?.name ?? '-'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Status</p>
                <p className="mt-1 text-sm text-slate-900">
                  {formatStatusLabel(selectedBatch.status)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Remaining</p>
                <p className="mt-1 text-sm text-slate-900">
                  {selectedTotals.remainingQuantity}
                </p>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">Progress</span>
                <span className="text-slate-500">
                  {selectedTotals.sortedQuantity} / {selectedTotals.totalQuantity}
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-100">
                <div
                  className="h-3 rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${Math.min(selectedTotals.progress, 100)}%` }}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-3 pr-4 font-medium">Product Name</th>
                    <th className="py-3 pr-4 font-medium">Total Quantity</th>
                    <th className="py-3 pr-4 font-medium">Sorted Quantity</th>
                    <th className="py-3 pr-4 font-medium">Remaining Quantity</th>
                    <th className="py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedBatch.sorting_items.length > 0 ? (
                    selectedBatch.sorting_items.map((item) => {
                      const totalQuantity = item.total_quantity ?? 0
                      const sortedQuantity = item.sorted_quantity ?? 0
                      const remainingQuantity = Math.max(
                        totalQuantity - sortedQuantity,
                        0,
                      )

                      return (
                        <tr key={item.id}>
                          <td className="py-3 pr-4 text-slate-900">
                            {item.products?.name ?? 'Unnamed product'}
                          </td>
                          <td className="py-3 pr-4 text-slate-600">
                            {totalQuantity}
                          </td>
                          <td className="py-3 pr-4 text-slate-600">
                            {sortedQuantity}
                          </td>
                          <td className="py-3 pr-4 font-medium text-slate-900">
                            {remainingQuantity}
                          </td>
                          <td className="py-3">
                            <div className="flex gap-2">
                              <button
                                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                type="button"
                                onClick={() => void handleChangeSorted(item, -1)}
                                disabled={sortedQuantity <= 0}
                              >
                                Decrease Sorted
                              </button>
                              <button
                                className="rounded-md border border-emerald-200 px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                                type="button"
                                onClick={() => void handleChangeSorted(item, 1)}
                                disabled={sortedQuantity >= totalQuantity}
                              >
                                Increase Sorted
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td className="py-4 text-slate-500" colSpan={5}>
                        No sorting items found for this batch.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No sorting batch selected
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Click a batch row or View to show item details here.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AdminLayout />}>
          {menuItems.map((item) => (
            <Route
              key={item.path}
              path={item.path}
              element={
                item.path === '/dashboard' ? (
                  <DashboardPage />
                ) : item.path === '/products' ? (
                  <ProductsPage />
                ) : item.path === '/orders' ? (
                  <OrdersPage />
                ) : item.path === '/warehouse' ? (
                  <WarehousePage />
                ) : item.path === '/sorting' ? (
                  <SortingPage />
                ) : item.path === '/pickup' ? (
                  <PickupPage />
                ) : item.path === '/dispatch' ? (
                  <DispatchPage />
                ) : (
                  <PlaceholderPage title={item.label} />
                )
              }
            />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
