import { ref, computed, watch } from 'vue'
import axios from 'axios'
import Cookies from 'js-cookie'
import { uploadImageToServer, syncProfileToBackend, resolveAssetUrl, isRealJwt } from '@/utils/uploadImage'

const KEYS = {
  account: 'tiki_profile_account',
  pets: 'tiki_beauty_profiles_v2',
  addresses: 'tiki_profile_addresses',
  billing: 'tiki_profile_billing',
  vouchers: 'tiki_beauty_vouchers_v2',
  tickets: 'tiki_profile_tickets',
  favorites: 'tiki_favorite_products'
}

const defaultAccount = {
  name: 'Alisa Gitten',
  email: 'alisa.gitten2910@gmail.com',
  phone: '+4 079 355 05 86',
  tier: 'VIP',
  avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80'
}

const defaultPets = [
  {
    id: 1,
    name: 'Everyday Glow & Waves',
    breed: 'Wavy • Medium Hair',
    type: 'Hair & Skin',
    age: 'Combination Skin',
    gender: 'Warm Neutral',
    weight: 'Long Length',
    size: 'Hydration Focus',
    diet: 'Sulfate-Free Botanical',
    specialNeeds: 'Heat protection & soft shine',
    photo: '/images/hero_model.jpg'
  }
]

const defaultAddresses = [
  {
    id: 'ADDR-1',
    label: 'Home',
    recipient: 'Alisa Gitten',
    phone: '+4 079 355 05 86',
    street: '42 Orchid Blossom Ave, Suite 4B',
    city: 'Phnom Penh',
    postalCode: '120101',
    notes: 'Gate code 4021, call on arrival',
    isDefault: true
  },
  {
    id: 'ADDR-2',
    label: 'Studio Office',
    recipient: 'Alisa Gitten',
    phone: '+4 079 355 05 86',
    street: '88 Norodom Blvd, Floor 5',
    city: 'Phnom Penh',
    postalCode: '120207',
    notes: 'Leave with reception desk',
    isDefault: false
  }
]

const defaultBilling = [
  {
    id: 'PAY-1',
    brand: 'Visa',
    last4: '4242',
    holder: 'ALISA GITTEN',
    expiry: '09/28',
    isDefault: true
  },
  {
    id: 'PAY-2',
    brand: 'ABA PayWay',
    last4: '8819',
    holder: 'Alisa Gitten',
    expiry: 'Linked',
    isDefault: false
  }
]

const defaultVouchers = [
  {
    id: 'VCH-1',
    code: 'TIKI10',
    title: '$10 Off Beauty Store',
    description: 'Valid on all botanical haircare, serums, moisturizers, and salon styling tools.',
    discountAmount: 10,
    minSpend: 30,
    expiresAt: '2026-12-31',
    status: 'Active'
  },
  {
    id: 'VCH-2',
    code: 'GLOW15',
    title: '$15 Spa & Store Treat',
    description: 'Enjoy $15 off orders over $60 or VIP Bridal & Royal Spa packages.',
    discountAmount: 15,
    minSpend: 60,
    expiresAt: '2026-12-31',
    status: 'Active'
  }
]

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fallback))
  } catch {
    return JSON.parse(JSON.stringify(fallback))
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage errors
  }
}

function getUserScope(acc) {
  const raw = acc?.id ? `id_${acc.id}` : (acc?.email ? `email_${String(acc.email).toLowerCase()}` : 'guest')
  return raw.replace(/[^a-z0-9_@.-]/gi, '_')
}

function scopedKey(baseKey, acc) {
  return `${baseKey}__${getUserScope(acc)}`
}

function isDemoAlisa(acc) {
  return String(acc?.email || '').toLowerCase() === 'alisa.gitten2910@gmail.com'
}

const defaultCustomerBilling = [
  {
    id: 'PAY-ABA',
    brand: 'ABA PayWay',
    last4: '',
    holder: 'Customer',
    expiry: 'KHQR',
    isDefault: true
  }
]

const account = ref(loadJson(KEYS.account, defaultAccount))
const pets = ref(loadJson(scopedKey(KEYS.pets, account.value), isDemoAlisa(account.value) ? defaultPets : []))
const addresses = ref(loadJson(scopedKey(KEYS.addresses, account.value), isDemoAlisa(account.value) ? defaultAddresses : []))
const billingMethods = ref(loadJson(scopedKey(KEYS.billing, account.value), isDemoAlisa(account.value) ? defaultBilling : defaultCustomerBilling))
const vouchers = ref(loadJson(scopedKey(KEYS.vouchers, account.value), defaultVouchers))
const supportTickets = ref(loadJson(scopedKey(KEYS.tickets, account.value), []))
const favoriteProductIds = ref(loadJson(scopedKey(KEYS.favorites, account.value), []))

const reloadScopedDataForAccount = (acc) => {
  pets.value = loadJson(scopedKey(KEYS.pets, acc), isDemoAlisa(acc) ? defaultPets : [])
  addresses.value = loadJson(scopedKey(KEYS.addresses, acc), isDemoAlisa(acc) ? defaultAddresses : [])
  billingMethods.value = loadJson(scopedKey(KEYS.billing, acc), isDemoAlisa(acc) ? defaultBilling : defaultCustomerBilling)
  vouchers.value = loadJson(scopedKey(KEYS.vouchers, acc), defaultVouchers)
  supportTickets.value = loadJson(scopedKey(KEYS.tickets, acc), [])
  favoriteProductIds.value = loadJson(scopedKey(KEYS.favorites, acc), [])
}

watch(account, (val) => saveJson(KEYS.account, val), { deep: true })
watch(pets, (val) => saveJson(scopedKey(KEYS.pets, account.value), val), { deep: true })
watch(addresses, (val) => saveJson(scopedKey(KEYS.addresses, account.value), val), { deep: true })
watch(billingMethods, (val) => saveJson(scopedKey(KEYS.billing, account.value), val), { deep: true })
watch(vouchers, (val) => saveJson(scopedKey(KEYS.vouchers, account.value), val), { deep: true })
watch(supportTickets, (val) => saveJson(scopedKey(KEYS.tickets, account.value), val), { deep: true })
watch(favoriteProductIds, (val) => saveJson(scopedKey(KEYS.favorites, account.value), val), { deep: true })

export function useProfile() {
  const defaultAddress = computed(() => addresses.value.find(a => a.isDefault) || addresses.value[0] || null)
  const defaultBilling = computed(() => billingMethods.value.find(b => b.isDefault) || billingMethods.value[0] || null)

  const setAccountFromBackend = (backendUser) => {
    if (!backendUser) return account.value
    const prevScope = getUserScope(account.value)
    const isDifferentUser =
      (backendUser.id !== undefined && account.value.id !== undefined && String(backendUser.id) !== String(account.value.id)) ||
      (backendUser.email && account.value.email && String(backendUser.email).toLowerCase() !== String(account.value.email).toLowerCase())

    const next = {
      ...account.value,
      id: backendUser.id ?? account.value.id,
      name: backendUser.name || (isDifferentUser ? 'Guest' : account.value.name),
      email: backendUser.email || (isDifferentUser ? '' : account.value.email),
      phone: backendUser.phone !== undefined && backendUser.phone !== null
        ? backendUser.phone
        : (isDifferentUser ? '' : account.value.phone),
      avatar: backendUser.avatar
        ? resolveAssetUrl(backendUser.avatar)
        : (isDifferentUser ? defaultAccount.avatar : account.value.avatar),
      role: backendUser.role?.name || backendUser.role || account.value.role
    }
    account.value = next
    saveJson(KEYS.account, next)

    if (getUserScope(next) !== prevScope) {
      reloadScopedDataForAccount(next)
    }

    return next
  }

  const fetchAccountFromBackend = async () => {
    const token = Cookies.get('accessToken')
    if (!isRealJwt(token)) return account.value

    try {
      const baseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
      const res = await axios.get(`${baseUrl}/auth/me`, {
        withCredentials: true,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      })
      const backendUser = res.data?.data || res.data?.user
      if (backendUser) {
        return setAccountFromBackend(backendUser)
      }
    } catch (err) {
      console.warn('Could not fetch profile from backend:', err)
    }
    return account.value
  }

  const updateAccount = async (fields) => {
    const nextFields = { ...fields }

    if (typeof nextFields.avatar === 'string' && nextFields.avatar.startsWith('data:image/')) {
      try {
        const uploaded = await uploadImageToServer(nextFields.avatar, 'avatars')
        nextFields.avatar = uploaded.url
      } catch (err) {
        console.warn('Avatar upload to backend failed, keeping local image:', err)
      }
    }

    account.value = { ...account.value, ...nextFields }
    saveJson(KEYS.account, account.value)

    try {
      await syncProfileToBackend(nextFields)
    } catch (err) {
      console.warn('Profile sync to backend failed:', err)
    }

    return account.value
  }

  const addPet = (petData) => {
    const newPet = { ...petData, id: Date.now() }
    pets.value.push(newPet)
    return newPet
  }

  const updatePet = (id, petData) => {
    const idx = pets.value.findIndex(p => p.id === id)
    if (idx !== -1) {
      pets.value[idx] = { ...pets.value[idx], ...petData, id }
    }
  }

  const deletePet = (id) => {
    const idx = pets.value.findIndex(p => p.id === id)
    if (idx !== -1) {
      pets.value.splice(idx, 1)
    }
  }

  const addAddress = (addrData) => {
    const newAddr = {
      id: 'ADDR-' + Date.now(),
      isDefault: addresses.value.length === 0,
      ...addrData
    }
    if (newAddr.isDefault) {
      addresses.value.forEach(a => (a.isDefault = false))
    }
    addresses.value.unshift(newAddr)
    return newAddr
  }

  const updateAddress = (id, addrData) => {
    const idx = addresses.value.findIndex(a => a.id === id)
    if (idx !== -1) {
      if (addrData.isDefault) {
        addresses.value.forEach(a => (a.isDefault = false))
      }
      addresses.value[idx] = { ...addresses.value[idx], ...addrData, id }
    }
  }

  const deleteAddress = (id) => {
    const idx = addresses.value.findIndex(a => a.id === id)
    if (idx !== -1) {
      const wasDefault = addresses.value[idx].isDefault
      addresses.value.splice(idx, 1)
      if (wasDefault && addresses.value.length > 0) {
        addresses.value[0].isDefault = true
      }
    }
  }

  const setDefaultAddress = (id) => {
    addresses.value.forEach(a => {
      a.isDefault = a.id === id
    })
  }

  const addBillingMethod = (methodData) => {
    const newMethod = {
      id: 'PAY-' + Date.now(),
      isDefault: billingMethods.value.length === 0,
      ...methodData
    }
    if (newMethod.isDefault) {
      billingMethods.value.forEach(b => (b.isDefault = false))
    }
    billingMethods.value.unshift(newMethod)
    return newMethod
  }

  const deleteBillingMethod = (id) => {
    const idx = billingMethods.value.findIndex(b => b.id === id)
    if (idx !== -1) {
      const wasDefault = billingMethods.value[idx].isDefault
      billingMethods.value.splice(idx, 1)
      if (wasDefault && billingMethods.value.length > 0) {
        billingMethods.value[0].isDefault = true
      }
    }
  }

  const setDefaultBillingMethod = (id) => {
    billingMethods.value.forEach(b => {
      b.isDefault = b.id === id
    })
  }

  const claimVoucher = (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase()
    if (!code) return { success: false, message: 'Please enter a voucher code.' }
    if (vouchers.value.some(v => v.code === code)) {
      return { success: false, message: `Voucher "${code}" is already in your wallet.` }
    }

    const catalog = {
      TIKIWELCOME: { title: '$15 Welcome Beauty Voucher', description: 'Complimentary $15 welcome credit for your first salon visit or beauty order.', discountAmount: 15, minSpend: 40 },
      TIKI10: { title: '$10 Off Beauty Store', description: 'Valid on all botanical haircare, serums, moisturizers, and salon styling tools.', discountAmount: 10, minSpend: 30 },
      GLOW15: { title: '$15 Spa & Store Treat', description: 'Enjoy $15 off orders over $60 or VIP Bridal & Royal Spa packages.', discountAmount: 15, minSpend: 60 },
      GLOW20: { title: '$20 VIP Glow Credit', description: 'Special seasonal beauty reward for VIP salon members.', discountAmount: 20, minSpend: 80 }
    }

    const template = catalog[code]
    if (!template) {
      return { success: false, message: 'Invalid voucher code. Try TIKIWELCOME or GLOW20.' }
    }

    const newVoucher = {
      id: 'VCH-' + Date.now(),
      code,
      ...template,
      expiresAt: '2026-12-31',
      status: 'Active'
    }
    vouchers.value.unshift(newVoucher)
    return { success: true, message: `Voucher "${code}" added!`, voucher: newVoucher }
  }

  const addSupportTicket = (ticketData) => {
    const newTicket = {
      id: 'TKT-' + Math.floor(1000 + Math.random() * 9000),
      status: 'Open',
      createdAt: new Date().toISOString(),
      ...ticketData
    }
    supportTickets.value.unshift(newTicket)
    return newTicket
  }

  const isProductFavorite = (productId) => {
    return favoriteProductIds.value.includes(productId)
  }

  const toggleFavoriteProduct = (productId) => {
    const idx = favoriteProductIds.value.indexOf(productId)
    if (idx !== -1) {
      favoriteProductIds.value.splice(idx, 1)
      return false
    } else {
      favoriteProductIds.value.push(productId)
      return true
    }
  }

  return {
    account,
    pets,
    addresses,
    billingMethods,
    vouchers,
    supportTickets,
    favoriteProductIds,
    defaultAddress,
    defaultBilling,
    setAccountFromBackend,
    fetchAccountFromBackend,
    updateAccount,
    addPet,
    updatePet,
    deletePet,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    addBillingMethod,
    deleteBillingMethod,
    setDefaultBillingMethod,
    claimVoucher,
    addSupportTicket,
    isProductFavorite,
    toggleFavoriteProduct
  }
}
