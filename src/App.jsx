import { useEffect, useState } from 'react'
import './App.css'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from '@/components/ui/table'

const API_BASE = 'https://flaskcrud-mu.vercel.app'

function App() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // dialog / form state
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ name: '', quantity: '', price: '' })

  useEffect(() => {
    fetchItems()
  }, [])

  async function fetchItems() {
    setLoading(true)
    setError(null)
      try {
      const res = await fetch(`${API_BASE}/items`)
      if (!res.ok) throw new Error('Failed to fetch items')
      const data = await res.json()
      setItems(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditingId(null)
    setForm({ name: '', quantity: '', price: '' })
    setIsDialogOpen(true)
  }

  function openEdit(item) {
    setEditingId(item.id)
    setForm({ name: item.name || '', quantity: item.quantity || '', price: item.price || '' })
    setIsDialogOpen(true)
  }

  async function handleSave() {
    if (!form.name || form.name.trim() === '') {
      setError('Name is required')
      return
    }
    setError(null)
    try {
      const payload = {
        name: form.name,
        quantity: form.quantity === '' ? null : Number(form.quantity),
        price: form.price === '' ? null : Number(form.price),
      }

      let res
      if (editingId) {
        res = await fetch(`${API_BASE}/items/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch(`${API_BASE}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Save failed')
      }

      setIsDialogOpen(false)
      await fetchItems()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this item?')) return
    try {
      const res = await fetch(`${API_BASE}/items/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      await fetchItems()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">NHAIapp — Items</h1>
        <div>
          <Button onClick={fetchItems} variant="outline" size="sm" className="mr-2">Refresh</Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreate}>New Item</Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit Item' : 'Create Item'}</DialogTitle>
                <DialogDescription>
                  Add or edit an item. Name is required.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-3 py-4">
                <div>
                  <Label>Name</Label>
                  <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <Label>Quantity</Label>
                  <Input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
                </div>
                <div>
                  <Label>Price</Label>
                  <Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                </div>
                {error && <div className="text-sm text-red-600">{error}</div>}
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleSave}>{editingId ? 'Update' : 'Create'}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <main>
        {loading ? (
          <div>Loading…</div>
        ) : error && !isDialogOpen ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Name</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Actions</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {items.map(item => (
                <TableRow key={item.id}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.quantity ?? '-'}</TableCell>
                  <TableCell>{item.price ?? '-'}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(item)}>Edit</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}>Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableCaption>{items.length === 0 ? 'No items yet' : `${items.length} items`}</TableCaption>
          </Table>
        )}
      </main>
    </div>
  )
}

export default App
