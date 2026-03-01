import { NotFoundPage } from '@payloadcms/next/views'
import { importMap } from '../../importMap'
import config from '@payload-config'

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] }>
}

// Default empty params for 404 context
const emptyParams = Promise.resolve({ segments: [] as string[] })
const emptySearch = Promise.resolve({} as Record<string, string | string[]>)

export default function NotFound(_props?: Args) {
  return NotFoundPage({
    config: Promise.resolve(config),
    importMap,
    params: emptyParams,
    searchParams: emptySearch,
  })
}
