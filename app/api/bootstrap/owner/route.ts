import { NextResponse } from 'next/server'
import {
  handleOwnerBootstrapRequest,
  handleUnsupportedBootstrapMethod,
} from '@/lib/auth/bootstrap'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request): Promise<NextResponse> {
  return handleOwnerBootstrapRequest(request)
}

export function GET(request: Request): NextResponse {
  return handleUnsupportedBootstrapMethod(request)
}

export function PUT(request: Request): NextResponse {
  return handleUnsupportedBootstrapMethod(request)
}

export function PATCH(request: Request): NextResponse {
  return handleUnsupportedBootstrapMethod(request)
}

export function DELETE(request: Request): NextResponse {
  return handleUnsupportedBootstrapMethod(request)
}

export function HEAD(request: Request): NextResponse {
  return handleUnsupportedBootstrapMethod(request)
}

export function OPTIONS(request: Request): NextResponse {
  return handleUnsupportedBootstrapMethod(request)
}
