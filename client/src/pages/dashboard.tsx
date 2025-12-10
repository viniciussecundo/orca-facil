import { Layout } from "@/components/layout";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Search, FileText, CheckCircle, Clock, MoreHorizontal, Copy, Trash, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link, useLocation } from "wouter";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { budgets, customers, updateBudget, duplicateBudget, deleteBudget } = useStore();
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'completed'>('all');

  const filteredBudgets = budgets.filter(b => {
    const customer = customers.find(c => c.id === b.customerId);
    const matchesSearch = customer?.name.toLowerCase().includes(search.toLowerCase()) || b.id.includes(search);
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalValue = (budget: typeof budgets[0]) => {
    const subtotal = budget.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    return subtotal - budget.discount;
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-heading font-semibold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Gerencie seus orçamentos e acompanhe vendas.</p>
        </div>
        <Link href="/budget/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Novo Orçamento
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="shadow-none border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Orçamentos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{budgets.length}</div>
          </CardContent>
        </Card>
        <Card className="shadow-none border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Em Aberto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">
              {budgets.filter(b => b.status === 'draft').length}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-none border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Concluídos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {budgets.filter(b => b.status === 'completed').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none border">
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <CardTitle>Orçamentos Recentes</CardTitle>
              <CardDescription>Lista de todos os orçamentos gerados.</CardDescription>
            </div>
            <div className="flex gap-2">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar cliente ou ID..." 
                  className="pl-8" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select 
                className="h-10 px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
              >
                <option value="all">Todos</option>
                <option value="draft">Rascunho</option>
                <option value="completed">Concluído</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="grid grid-cols-12 gap-4 p-4 border-b bg-secondary/50 font-medium text-sm text-muted-foreground">
              <div className="col-span-2 md:col-span-1">ID</div>
              <div className="col-span-4 md:col-span-3">Cliente</div>
              <div className="hidden md:block col-span-2">Data</div>
              <div className="col-span-3 md:col-span-2 text-right">Valor</div>
              <div className="col-span-2 md:col-span-2 text-center">Status</div>
              <div className="col-span-1 md:col-span-2 text-right">Ações</div>
            </div>
            {filteredBudgets.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                Nenhum orçamento encontrado.
              </div>
            ) : (
              filteredBudgets.map((budget) => {
                const customer = customers.find(c => c.id === budget.customerId);
                return (
                  <div key={budget.id} className="grid grid-cols-12 gap-4 p-4 border-b last:border-0 items-center hover:bg-secondary/20 transition-colors text-sm">
                    <div className="col-span-2 md:col-span-1 font-mono text-xs text-muted-foreground">#{budget.id}</div>
                    <div className="col-span-4 md:col-span-3 font-medium truncate text-foreground">{customer?.name || 'Cliente Removido'}</div>
                    <div className="hidden md:block col-span-2 text-muted-foreground">
                      {format(new Date(budget.createdAt), "dd MMM, yyyy", { locale: ptBR })}
                    </div>
                    <div className="col-span-3 md:col-span-2 text-right font-medium text-foreground">
                      R$ {totalValue(budget).toFixed(2)}
                    </div>
                    <div className="col-span-2 md:col-span-2 text-center">
                      <Badge variant="outline" className={cn(
                        "font-normal",
                        budget.status === 'completed' 
                          ? "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20" 
                          : "bg-orange-500/10 text-orange-600 border-orange-500/20 hover:bg-orange-500/20"
                      )}>
                        {budget.status === 'completed' ? 'Concluído' : 'Rascunho'}
                      </Badge>
                    </div>
                    <div className="col-span-1 md:col-span-2 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Ações</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => setLocation(`/budget/${budget.id}`)}>
                            <FileText className="mr-2 h-4 w-4" /> Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.open(`/p/${budget.id}`, '_blank')}>
                            <ExternalLink className="mr-2 h-4 w-4" /> Ver Público
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => duplicateBudget(budget.id)}>
                            <Copy className="mr-2 h-4 w-4" /> Duplicar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {budget.status === 'draft' && (
                            <DropdownMenuItem onClick={() => updateBudget(budget.id, { status: 'completed' })}>
                              <CheckCircle className="mr-2 h-4 w-4 text-emerald-600" /> Marcar Concluído
                            </DropdownMenuItem>
                          )}
                          {budget.status === 'completed' && (
                            <DropdownMenuItem onClick={() => updateBudget(budget.id, { status: 'draft' })}>
                              <Clock className="mr-2 h-4 w-4 text-orange-600" /> Reabrir
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => deleteBudget(budget.id)} className="text-destructive focus:text-destructive">
                            <Trash className="mr-2 h-4 w-4" /> Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </Layout>
  );
}
