import { useStore } from "@/lib/store";
import { useRoute } from "wouter";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Printer, Download, Mail, Copy } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function PublicBudget() {
  const [, params] = useRoute("/p/:id");
  const { budgets, customers } = useStore();
  
  const budget = budgets.find(b => b.id === params?.id);
  const customer = customers.find(c => c.id === budget?.customerId);

  if (!budget || !customer) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800">Orçamento não encontrado</h1>
          <p className="text-gray-600">O link pode estar expirado ou incorreto.</p>
        </div>
      </div>
    );
  }

  const subtotal = budget.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
  const total = subtotal - budget.discount;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 print:bg-white print:p-0">
      <div className="max-w-4xl mx-auto">
        {/* Toolbar - Hidden in Print */}
        <div className="mb-6 flex justify-between items-center no-print">
          <div className="text-sm text-gray-500">
            Visualização Pública
          </div>
          <div className="flex gap-2">
            <Button onClick={handlePrint} className="gap-2">
              <Printer className="h-4 w-4" />
              Imprimir / PDF
            </Button>
          </div>
        </div>

        {/* Paper Document */}
        <div className="bg-white shadow-xl rounded-lg overflow-hidden print:shadow-none print:rounded-none">
          {/* Header */}
          <div className="bg-slate-900 text-white p-8 print:bg-slate-900 print:text-white print-color-adjust-exact">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-heading font-bold">ORÇAMENTO</h1>
                <p className="text-slate-400 mt-1">#{budget.id}</p>
              </div>
              <div className="text-right">
                <div className="font-bold text-xl">Sua Empresa</div>
                <div className="text-slate-400 text-sm mt-1">
                  contato@suaempresa.com<br />
                  (11) 99999-9999<br />
                  CNPJ: 00.000.000/0001-00
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-8">
            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Cliente</h3>
                <div className="font-bold text-lg">{customer.name}</div>
                <div className="text-gray-600">
                  {customer.email && <div>{customer.email}</div>}
                  {customer.phone && <div>{customer.phone}</div>}
                </div>
              </div>
              <div className="text-right">
                 <div className="flex justify-end gap-8">
                   <div>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Data</h3>
                      <div className="font-medium">{format(new Date(budget.createdAt), "dd/MM/yyyy")}</div>
                   </div>
                   <div>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Validade</h3>
                      <div className="font-medium">{format(new Date(budget.validUntil), "dd/MM/yyyy")}</div>
                   </div>
                 </div>
              </div>
            </div>

            <Separator />

            {/* Items Table */}
            <div>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-slate-100">
                    <th className="py-3 text-sm font-bold text-slate-500 w-1/2">Descrição</th>
                    <th className="py-3 text-sm font-bold text-slate-500 text-center">Qtd</th>
                    <th className="py-3 text-sm font-bold text-slate-500 text-right">Unitário</th>
                    <th className="py-3 text-sm font-bold text-slate-500 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {budget.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-4">
                        <div className="font-bold text-slate-800">{item.name}</div>
                        <div className="text-sm text-slate-500">{item.description}</div>
                      </td>
                      <td className="py-4 text-center">{item.quantity}</td>
                      <td className="py-4 text-right">R$ {item.unitPrice.toFixed(2)}</td>
                      <td className="py-4 text-right font-medium">R$ {(item.quantity * item.unitPrice).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-64 space-y-3">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                {budget.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Desconto</span>
                    <span>- R$ {budget.discount.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between items-center pt-2">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-heading font-bold text-2xl text-primary">R$ {total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Notes */}
            {budget.notes && (
              <div className="bg-slate-50 p-6 rounded-lg border border-slate-100 mt-8">
                <h3 className="text-sm font-bold text-slate-700 mb-2">Observações e Condições</h3>
                <p className="text-sm text-slate-600 whitespace-pre-line">{budget.notes}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-slate-50 p-8 text-center text-sm text-slate-400 border-t print:bg-white">
            <p>Obrigado pela preferência!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
