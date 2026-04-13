import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Plus, Trash2, DollarSign, Calendar, Pencil, Save, X } from 'lucide-react';
import { Header } from '@/components/navigation/Header';

interface SoftwareItem {
  id: string;
  name: string;
  category: 'hosting' | 'api' | 'tools' | 'services';
  monthlyCost: number;
  proposedBudget: number;
  oneTimeCost: number;
  notes: string;
}

const initialSoftware: SoftwareItem[] = [
  { id: '1', name: 'Lovable (Build Credits)', category: 'tools', monthlyCost: 0, proposedBudget: 100, oneTimeCost: 600, notes: '~1000 credits for heavy build month' },
  { id: '2', name: 'Supabase (Database & Auth)', category: 'hosting', monthlyCost: 25, proposedBudget: 50, oneTimeCost: 0, notes: 'Pro plan' },
  { id: '3', name: 'Stripe (Payments)', category: 'services', monthlyCost: 0, proposedBudget: 0, oneTimeCost: 0, notes: '2.9% + 30c per transaction' },
  { id: '4', name: 'Fathom (Analytics)', category: 'tools', monthlyCost: 14, proposedBudget: 14, oneTimeCost: 0, notes: 'Privacy-focused analytics' },
  { id: '5', name: 'Resend (Email)', category: 'api', monthlyCost: 0, proposedBudget: 20, oneTimeCost: 0, notes: 'Pay-as-you-go' },
  { id: '6', name: 'OpenAI API (Scout)', category: 'api', monthlyCost: 50, proposedBudget: 100, oneTimeCost: 0, notes: 'GPT-4 for AI features' },
  { id: '7', name: 'Domain & DNS', category: 'hosting', monthlyCost: 2, proposedBudget: 2, oneTimeCost: 15, notes: 'getmyselfhelp.com' },
];

export default function SoftwareBudget() {
  const [software, setSoftware] = useState<SoftwareItem[]>(initialSoftware);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<SoftwareItem>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState<Partial<SoftwareItem>>({
    name: '',
    category: 'tools',
    monthlyCost: 0,
    proposedBudget: 0,
    oneTimeCost: 0,
    notes: '',
  });

  const totalMonthlyCost = software.reduce((sum, item) => sum + item.monthlyCost, 0);
  const totalProposedBudget = software.reduce((sum, item) => sum + item.proposedBudget, 0);
  const totalOneTimeCost = software.reduce((sum, item) => sum + item.oneTimeCost, 0);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'hosting': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'api': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'tools': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'services': return 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const startEdit = (item: SoftwareItem) => {
    setEditingId(item.id);
    setEditForm(item);
  };

  const saveEdit = () => {
    if (!editingId) return;
    setSoftware(prev => prev.map(item => 
      item.id === editingId ? { ...item, ...editForm } as SoftwareItem : item
    ));
    setEditingId(null);
    setEditForm({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const deleteItem = (id: string) => {
    setSoftware(prev => prev.filter(item => item.id !== id));
  };

  const addItem = () => {
    if (!newItem.name) return;
    const id = Date.now().toString();
    setSoftware(prev => [...prev, { ...newItem, id } as SoftwareItem]);
    setNewItem({
      name: '',
      category: 'tools',
      monthlyCost: 0,
      proposedBudget: 0,
      oneTimeCost: 0,
      notes: '',
    });
    setShowAddForm(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Software & Budget</h1>
          <p className="text-muted-foreground">Track platform costs, API usage, and budget allocations</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Current Monthly Cost</CardDescription>
              <CardTitle className="text-2xl flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                ${totalMonthlyCost.toFixed(2)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Proposed Monthly Budget</CardDescription>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                ${totalProposedBudget.toFixed(2)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>One-Time Build Costs</CardDescription>
              <CardTitle className="text-2xl flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-amber-600" />
                ${totalOneTimeCost.toFixed(2)}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Software List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Software & Services</CardTitle>
                <CardDescription>All tools and services used by the platform</CardDescription>
              </div>
              <Button onClick={() => setShowAddForm(true)} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Add Form */}
            {showAddForm && (
              <div className="mb-4 p-4 border border-border rounded-lg bg-muted/30">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-3">
                  <Input
                    placeholder="Software name"
                    value={newItem.name}
                    onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                    className="md:col-span-2"
                  />
                  <select
                    value={newItem.category}
                    onChange={(e) => setNewItem(prev => ({ ...prev, category: e.target.value as SoftwareItem['category'] }))}
                    className="h-10 px-3 rounded-md border border-input bg-background"
                  >
                    <option value="hosting">Hosting</option>
                    <option value="api">API</option>
                    <option value="tools">Tools</option>
                    <option value="services">Services</option>
                  </select>
                  <Input
                    type="number"
                    placeholder="Monthly $"
                    value={newItem.monthlyCost || ''}
                    onChange={(e) => setNewItem(prev => ({ ...prev, monthlyCost: parseFloat(e.target.value) || 0 }))}
                  />
                  <Input
                    type="number"
                    placeholder="Budget $"
                    value={newItem.proposedBudget || ''}
                    onChange={(e) => setNewItem(prev => ({ ...prev, proposedBudget: parseFloat(e.target.value) || 0 }))}
                  />
                  <Input
                    type="number"
                    placeholder="One-time $"
                    value={newItem.oneTimeCost || ''}
                    onChange={(e) => setNewItem(prev => ({ ...prev, oneTimeCost: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Notes"
                    value={newItem.notes}
                    onChange={(e) => setNewItem(prev => ({ ...prev, notes: e.target.value }))}
                    className="flex-1"
                  />
                  <Button onClick={addItem} size="sm">
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                  <Button onClick={() => setShowAddForm(false)} variant="ghost" size="sm">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 py-3 px-2 bg-muted/50 rounded-t-lg text-sm font-medium text-muted-foreground">
              <div className="col-span-3">Software</div>
              <div className="col-span-1">Category</div>
              <div className="col-span-2 text-right">Monthly</div>
              <div className="col-span-2 text-right">Budget</div>
              <div className="col-span-2 text-right">One-time</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            <Separator />

            {/* Software Items */}
            {software.map((item) => (
              <div key={item.id}>
                {editingId === item.id ? (
                  <div className="grid grid-cols-12 gap-4 py-3 px-2 items-center">
                    <Input
                      value={editForm.name || ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                      className="col-span-3"
                    />
                    <select
                      value={editForm.category}
                      onChange={(e) => setEditForm(prev => ({ ...prev, category: e.target.value as SoftwareItem['category'] }))}
                      className="col-span-1 h-10 px-2 rounded-md border border-input bg-background text-xs"
                    >
                      <option value="hosting">Hosting</option>
                      <option value="api">API</option>
                      <option value="tools">Tools</option>
                      <option value="services">Services</option>
                    </select>
                    <Input
                      type="number"
                      value={editForm.monthlyCost || ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, monthlyCost: parseFloat(e.target.value) || 0 }))}
                      className="col-span-2 text-right"
                    />
                    <Input
                      type="number"
                      value={editForm.proposedBudget || ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, proposedBudget: parseFloat(e.target.value) || 0 }))}
                      className="col-span-2 text-right"
                    />
                    <Input
                      type="number"
                      value={editForm.oneTimeCost || ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, oneTimeCost: parseFloat(e.target.value) || 0 }))}
                      className="col-span-2 text-right"
                    />
                    <div className="col-span-2 flex justify-end gap-1">
                      <Button onClick={saveEdit} size="sm" variant="ghost">
                        <Save className="h-4 w-4" />
                      </Button>
                      <Button onClick={cancelEdit} size="sm" variant="ghost">
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-12 gap-4 py-3 px-2 items-center hover:bg-muted/30 rounded">
                    <div className="col-span-3">
                      <div className="font-medium text-foreground">{item.name}</div>
                      {item.notes && <div className="text-xs text-muted-foreground">{item.notes}</div>}
                    </div>
                    <div className="col-span-1">
                      <Badge variant="secondary" className={getCategoryColor(item.category)}>
                        {item.category}
                      </Badge>
                    </div>
                    <div className="col-span-2 text-right font-mono">
                      ${item.monthlyCost.toFixed(2)}
                    </div>
                    <div className="col-span-2 text-right font-mono text-primary">
                      ${item.proposedBudget.toFixed(2)}
                    </div>
                    <div className="col-span-2 text-right font-mono text-muted-foreground">
                      {item.oneTimeCost > 0 ? `$${item.oneTimeCost.toFixed(2)}` : '—'}
                    </div>
                    <div className="col-span-2 flex justify-end gap-1">
                      <Button onClick={() => startEdit(item)} size="sm" variant="ghost">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button onClick={() => deleteItem(item.id)} size="sm" variant="ghost" className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
                <Separator />
              </div>
            ))}

            {/* Totals */}
            <div className="grid grid-cols-12 gap-4 py-4 px-2 bg-muted/30 rounded-b-lg font-semibold">
              <div className="col-span-4">Totals</div>
              <div className="col-span-2 text-right">${totalMonthlyCost.toFixed(2)}</div>
              <div className="col-span-2 text-right text-primary">${totalProposedBudget.toFixed(2)}</div>
              <div className="col-span-2 text-right">${totalOneTimeCost.toFixed(2)}</div>
              <div className="col-span-2"></div>
            </div>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center mt-6">
          This is an internal admin view. Data is stored locally in this session.
        </p>
      </div>
    </div>
  );
}
