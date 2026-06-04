"use client"

import { useEffect, useMemo, useState } from "react"
import type { Vault } from "@/types"

const STORAGE_KEY = "nullspace:published-vaults"

function isVault(value: unknown): value is Vault {
  if (!value || typeof value !== "object") return false
  const vault = value as Partial<Vault>
  return (
    typeof vault.id === "string" &&
    typeof vault.name === "string" &&
    typeof vault.desc === "string" &&
    typeof vault.category === "string" &&
    Array.isArray(vault.schema) &&
    typeof vault.price === "number" &&
    typeof vault.provider === "string" &&
    typeof vault.queries === "number" &&
    typeof vault.earnings === "number" &&
    typeof vault.status === "string" &&
    typeof vault.lastQueried === "string" &&
    typeof vault.liveQueried === "boolean" &&
    Array.isArray(vault.conditions)
  )
}

export function getPublishedVaults() {
  if (typeof window === "undefined") return []

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) return []

    const parsed = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(isVault)
  } catch {
    return []
  }
}

export function savePublishedVault(vault: Vault) {
  const published = getPublishedVaults()
  const next = [vault, ...published.filter((v) => v.id !== vault.id)]
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

export function usePublishedVaults() {
  const [vaults, setVaults] = useState<Vault[]>([])

  useEffect(() => {
    const load = () => setVaults(getPublishedVaults())

    load()
    window.addEventListener("storage", load)
    return () => window.removeEventListener("storage", load)
  }, [])

  return vaults
}

export function useMergedVaults(vaults: Vault[]) {
  const publishedVaults = usePublishedVaults()

  return useMemo(() => {
    const ids = new Set(publishedVaults.map((v) => v.id))
    return [
      ...publishedVaults,
      ...vaults.filter((v) => !ids.has(v.id)),
    ]
  }, [publishedVaults, vaults])
}
