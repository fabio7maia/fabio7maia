import { REST_DELETE, REST_GET, REST_PATCH, REST_POST, REST_PUT } from '@payloadcms/next/routes'
import type { NextRequest } from 'next/server'
import config from '@payload-config'

// The Payload route helpers use `slug` as the param name internally; Next.js 15 strict
// route types use the actual directory name (`payload`). Cast via `unknown` to bridge
// the incompatibility without losing type safety elsewhere.
type Ctx = { params: Promise<{ payload?: string[] }> }

const _GET = REST_GET(config)
const _POST = REST_POST(config)
const _DELETE = REST_DELETE(config)
const _PATCH = REST_PATCH(config)
const _PUT = REST_PUT(config)

export const GET = (req: NextRequest, ctx: Ctx) => _GET(req, ctx as never)
export const POST = (req: NextRequest, ctx: Ctx) => _POST(req, ctx as never)
export const DELETE = (req: NextRequest, ctx: Ctx) => _DELETE(req, ctx as never)
export const PATCH = (req: NextRequest, ctx: Ctx) => _PATCH(req, ctx as never)
export const PUT = (req: NextRequest, ctx: Ctx) => _PUT(req, ctx as never)
