import mongoose from 'mongoose'
import { models, makeId } from '../models/index.js'
import { seedData } from '../data/seed.js'

/**
 * A very small repository layer with two interchangeable drivers:
 *
 *   mongo   — the real deal, used whenever MONGODB_URI is reachable
 *   memory  — an in-process fallback with the same API and the same seed data
 *
 * The fallback exists so the whole SkillConnect stack can be demonstrated on a
 * machine without MongoDB installed. Routes never know which one is active.
 */

const state = { driver: 'memory', uri: '' }

const memory = { workers: [], customers: [], jobs: [], reviews: [], notifications: [] }

const clone = (value) => JSON.parse(JSON.stringify(value))

function valueMatches(actual, expected) {
  if (expected && typeof expected === 'object' && !Array.isArray(expected)) {
    if ('$in' in expected) {
      const list = expected.$in
      return Array.isArray(actual) ? actual.some((v) => list.includes(v)) : list.includes(actual)
    }
    if ('$nin' in expected) {
      const list = expected.$nin
      return Array.isArray(actual) ? !actual.some((v) => list.includes(v)) : !list.includes(actual)
    }
    if ('$ne' in expected) return actual !== expected.$ne
    if ('$regex' in expected) {
      const flags = expected.$options || ''
      return new RegExp(expected.$regex, flags).test(String(actual ?? ''))
    }
    if ('$exists' in expected) return (actual !== undefined && actual !== null && actual !== '') === expected.$exists
  }
  if (Array.isArray(actual)) return actual.includes(expected)
  return actual === expected
}

function docMatches(doc, filter = {}) {
  return Object.entries(filter).every(([key, expected]) => {
    if (key === '$or') return expected.some((sub) => docMatches(doc, sub))
    return valueMatches(doc[key], expected)
  })
}

function sortDocs(docs, sort) {
  if (!sort) return docs
  const [field, dir] = Object.entries(sort)[0]
  return [...docs].sort((a, b) => {
    const av = a[field] ?? ''
    const bv = b[field] ?? ''
    if (av === bv) return 0
    return (av > bv ? 1 : -1) * (dir === 1 ? 1 : -1)
  })
}

class MemoryCollection {
  constructor(name, prefix) {
    this.name = name
    this.prefix = prefix
  }

  get rows() {
    return memory[this.name]
  }

  async find(filter = {}, { sort = { createdAt: -1 }, limit } = {}) {
    const found = sortDocs(this.rows.filter((doc) => docMatches(doc, filter)), sort)
    return clone(limit ? found.slice(0, limit) : found)
  }

  async findOne(filter = {}) {
    const found = this.rows.find((doc) => docMatches(doc, filter))
    return found ? clone(found) : null
  }

  async findById(id) {
    return this.findOne({ _id: id })
  }

  async create(data) {
    const doc = {
      _id: data._id || makeId(this.prefix),
      createdAt: data.createdAt || new Date().toISOString(),
      ...data,
    }
    this.rows.push(doc)
    return clone(doc)
  }

  async updateById(id, patch) {
    const index = this.rows.findIndex((doc) => doc._id === id)
    if (index === -1) return null
    this.rows[index] = { ...this.rows[index], ...patch }
    return clone(this.rows[index])
  }

  async deleteById(id) {
    const index = this.rows.findIndex((doc) => doc._id === id)
    if (index === -1) return false
    this.rows.splice(index, 1)
    return true
  }

  async count(filter = {}) {
    return this.rows.filter((doc) => docMatches(doc, filter)).length
  }

  async insertMany(docs) {
    for (const doc of docs) await this.create(doc)
  }
}

class MongoCollection {
  constructor(name, model) {
    this.name = name
    this.model = model
  }

  async find(filter = {}, { sort = { createdAt: -1 }, limit } = {}) {
    let query = this.model.find(filter).sort(sort)
    if (limit) query = query.limit(limit)
    return query.lean()
  }

  async findOne(filter = {}) {
    return this.model.findOne(filter).lean()
  }

  async findById(id) {
    return this.model.findById(id).lean()
  }

  async create(data) {
    const created = await this.model.create(data)
    return created.toObject()
  }

  async updateById(id, patch) {
    return this.model.findByIdAndUpdate(id, patch, { new: true }).lean()
  }

  async deleteById(id) {
    const res = await this.model.findByIdAndDelete(id)
    return Boolean(res)
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter)
  }

  async insertMany(docs) {
    await this.model.insertMany(docs)
  }
}

const prefixes = { workers: 'w', customers: 'c', jobs: 'j', reviews: 'r', notifications: 'n' }

function buildCollections(driver) {
  const entries = Object.keys(prefixes).map((name) => [
    name,
    driver === 'mongo' ? new MongoCollection(name, models[name]) : new MemoryCollection(name, prefixes[name]),
  ])
  return Object.fromEntries(entries)
}

export const db = buildCollections('memory')

function swapDriver(driver) {
  state.driver = driver
  const next = buildCollections(driver)
  for (const key of Object.keys(next)) db[key] = next[key]
}

async function seedIfEmpty() {
  for (const name of Object.keys(prefixes)) {
    const existing = await db[name].count()
    if (existing === 0 && seedData[name]?.length) {
      await db[name].insertMany(clone(seedData[name]))
    }
  }
}

export async function initStore({ uri, logger = console }) {
  state.uri = uri
  if (uri) {
    try {
      mongoose.set('strictQuery', false)
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 })
      swapDriver('mongo')
      logger.log(`[skillconnect] MongoDB connected — ${uri}`)
    } catch (error) {
      swapDriver('memory')
      logger.warn(
        `[skillconnect] MongoDB unreachable (${error.message.split('\n')[0]}). ` +
          'Falling back to the in-memory store — data resets when the server restarts.',
      )
    }
  } else {
    logger.warn('[skillconnect] No MONGODB_URI configured. Using the in-memory store.')
  }

  await seedIfEmpty()
  return state.driver
}

export const storeState = state
export const isMongo = () => state.driver === 'mongo'
