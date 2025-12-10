import { Layout } from "@/components/layout";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, Plus, Trash2, Printer, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link, useLocation, useRoute } from "wouter";
import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { BudgetItem } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { nanoid } from "nanoid";

export default function BudgetEditor() {
  const [, params] = useRoute("/budget/:id");
  const [, setLocation] = useLocation();
  const { budgets, customers, services, addBudget, updateBudget } = useStore();
  const { toast } = useToast();
  const isNew = params?.id === "new";

  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("");
  const [validDays, setValidDays] = useState(7);
  const [status, setStatus] = useState<'draft' | 'completed'>('draft');

  // Load existing budget
  useEffect(() => {
    if (!isNew && params?.id) {
      const budget = budgets.find(b => b.id === params.id);
      if (budget) {
        setCustomerId(budget.customerId);
        setItems(budget.items);
        setDiscount(budget.discount);
        setNotes(budget.notes || "");
        setStatus(budget.status);
        // Calculate valid days approx
        const diffTime = Math.abs(new Date(budget.validUntil).getTime() - new Date(budget.createdAt).getTime());
        setValidDays(Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
      }
    }
  }, [params?.id, budgets, isNew]);

  const handleAddItem = (serviceId?: string) => {
    if (serviceId) {
      const service = services.find(s => s.id === serviceId);
      if (service) {
        setItems([...items, {
          id: Math.random().toString(36).substring(7),
          serviceId: service.id,
          name: service.name,
          description: service.description,
          quantity: 1,
          unitPrice: service.defaultPrice
        }]);
      }
    } else {
      setItems([...items, {
        id: Math.random().toString(36).substring(7),
        name: "Novo Item Personalizado",
        description: "",
        quantity: 1,
        unitPrice: 0
      }]);
    }
  };

  const updateItem = (id: string, updates: Partial<BudgetItem>) => {
    setItems(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
  const total = subtotal - discount;

  const handleSave = () => {
    if (!customerId) {
      toast({ title: "Selecione um cliente", variant: "destructive" });
      return;
    }
    if (items.length === 0) {
      toast({ title: "Adicione pelo menos um item", variant: "destructive" });
      return;
    }

    const budgetData = {
      customerId,
      items,
      discount,
      notes,
      status,
      validUntil: new Date(Date.now() + validDays * 24 * 60 * 60 * 1000).toISOString(),
    };

    if (isNew) {
      const newId = addBudget(budgetData);
      toast({ title: "Orçamento criado!" });
      setLocation(`/budget/${newId}`);
    } else if (params?.id) {
      updateBudget(params.id, budgetData);
      toast({ title: "Orçamento atualizado!" });
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold font-heading text-foreground">
              {isNew ? 'Novo Orçamento' : `Editar Orçamento #${params?.id}`}
            </h1>
            <p className="text-muted-foreground text-sm">Preencha os dados abaixo.</p>
          </div>
        </div>
        <div className="flex gap-2">
          {!isNew && (
             <Button variant="outline" onClick={() => window.open(`/p/${params?.id}`, '_blank')}>
               <Printer className="h-4 w-4 mr-2" />
               Visualizar / Imprimir
             </Button>
          )}
          <Button onClick={handleSave} className="gap-2">
            <Save className="h-4 w-4" />
            Salvar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Items Section */}
          <Card className="shadow-none border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Itens do Orçamento</CardTitle>
              <DropdownMenuWrapper 
                services={services} 
                onSelect={handleAddItem} 
              />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.length === 0 && (
                  <div className="text-center py-8 border-2 border-dashed border-border rounded-lg text-muted-foreground">
                    Nenhum item adicionado. Adicione serviços ou itens manuais.
                  </div>
                )}
                {items.map((item, index) => (
                  <div key={item.id} className="flex gap-4 items-start p-4 border rounded-lg bg-card hover:bg-secondary/20 transition-colors animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex-1 space-y-2">
                      <div className="flex gap-2">
                        <Input 
                          value={item.name} 
                          onChange={(e) => updateItem(item.id, { name: e.target.value })}
                          className="font-medium"
                          placeholder="Nome do item"
                        />
                      </div>
                      <Textarea 
                        value={item.description}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        placeholder="Descrição detalhada..."
                        rows={2}
                        className="text-sm resize-none"
                      />
                    </div>
                    <div className="w-24 space-y-2">
                      <Label className="text-xs text-muted-foreground">Qtd</Label>
                      <Input 
                        type="number" 
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) })}
                      />
                    </div>
                    <div className="w-32 space-y-2">
                      <Label className="text-xs text-muted-foreground">Valor Unit.</Label>
                      <div className="relative">
                        <span className="absolute left-2 top-2.5 text-xs text-muted-foreground">R$</span>
                        <Input 
                          type="number" 
                          min="0"
                          step="0.01"
                          className="pl-6"
                          value={item.unitPrice}
                          onChange={(e) => updateItem(item.id, { unitPrice: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="w-24 pt-6 text-right font-medium text-sm">
                       R$ {(item.quantity * item.unitPrice).toFixed(2)}
                    </div>
                    <div className="pt-6">
                      <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none border">
            <CardHeader>
              <CardTitle className="text-lg">Observações</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea 
                placeholder="Condições de pagamento, prazos de entrega, etc..." 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Settings Section */}
          <Card className="shadow-none border">
            <CardHeader>
              <CardTitle className="text-lg">Detalhes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Cliente</Label>
                <Select value={customerId} onValueChange={setCustomerId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="text-xs text-muted-foreground text-right">
                  <Link href="/customers" className="hover:underline text-primary">Gerenciar clientes</Link>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Validade (dias)</Label>
                <Select value={validDays.toString()} onValueChange={(v) => setValidDays(Number(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 dias</SelectItem>
                    <SelectItem value="15">15 dias</SelectItem>
                    <SelectItem value="30">30 dias</SelectItem>
                    <SelectItem value="60">60 dias</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={(v: any) => setStatus(v)}>
                  <SelectTrigger>
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Rascunho</SelectItem>
                    <SelectItem value="completed">Concluído</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Totals Section */}
          <Card className="bg-secondary/30 shadow-none border">
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>R$ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Desconto</span>
                <div className="w-24 relative">
                  <span className="absolute left-2 top-1.5 text-xs text-muted-foreground">R$</span>
                  <Input 
                    type="number" 
                    className="h-8 pl-6 text-right bg-background border-border" 
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                  />
                </div>
              </div>
              <Separator />
              <div className="flex justify-between items-end">
                <span className="font-semibold text-lg">Total</span>
                <div className="text-right">
                  <span className="block text-2xl font-heading font-bold text-primary">
                    R$ {total.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" size="lg" onClick={handleSave}>
                {status === 'completed' ? <CheckCircle className="mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
                {status === 'completed' ? 'Salvar como Concluído' : 'Salvar Rascunho'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

// Helper component for dropdown
function DropdownMenuWrapper({ services, onSelect }: { services: any[], onSelect: (id?: string) => void }) {
  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={() => onSelect()}>
        <Plus className="h-4 w-4 mr-2" />
        Item Manual
      </Button>
      <Select onValueChange={onSelect} value="">
        <SelectTrigger className="w-[180px] h-9">
          <SelectValue placeholder="Adicionar Serviço" />
        </SelectTrigger>
        <SelectContent>
          {services.map(s => (
             <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
