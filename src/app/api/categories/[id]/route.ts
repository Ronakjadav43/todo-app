import { NextResponse } from 'next/server'
type Params = { params: Promise<{ id: string }> }
export async function GET(_r: Request, _p: Params) { return NextResponse.json({ success: false, error: 'Use /api/tags instead' }, { status: 410 }) }
export async function PATCH(_r: Request, _p: Params) { return NextResponse.json({ success: false, error: 'Use /api/tags instead' }, { status: 410 }) }
export async function DELETE(_r: Request, _p: Params) { return NextResponse.json({ success: false, error: 'Use /api/tags instead' }, { status: 410 }) }
